import { gql, type ApolloClient, type DefaultContext } from '@apollo/client/core';
import { trackTransaction } from '@kiva/kv-analytics';
import numeral from 'numeral';
import type { DropInWrapper } from './useBraintreeDropIn';
import { pollForFinishedCheckout } from './checkoutStatus';
import { ShopError, parseShopError } from './shopError';
import { callShopMutation, callShopQuery } from './shopQueries';
import { validatePreCheckout } from './validatePreCheckout';
import { wait } from './util/poll';
import { getVisitorID } from './util/visitorId';
import { redirectTo } from './util/redirect';
import { getCheckoutTrackingData } from './receipt';
import { addGivingFund, addCustomGivingFund } from './givingFunds';
import { setTipDonation } from './basketItems';
import { removeKivaCredit } from './basketCredits';

interface CreditAmountNeededData {
	shop: {
		id: string,
		basket: {
			id: string,
			totals: {
				creditAmountNeeded: string,
			} | null,
		} | null,
	} | null,
}

async function creditAmountNeeded(apollo: ApolloClient<any>, context?: DefaultContext): Promise<string|null> {
	const data = await callShopQuery<CreditAmountNeededData>(apollo, {
		query: gql`
			query creditAmountNeeded($basketId: String) {
				shop (basketId: $basketId) {
					id
					basket {
						id
						totals {
							creditAmountNeeded
						}
					}
				}
			}
		`,
		fetchPolicy: 'network-only',
		context,
	}, 0);
	return data?.shop?.basket?.totals?.creditAmountNeeded;
}

const creditCheckoutMutation = gql`
	mutation creditCheckout(
		$basketId: String,
		$visitorId: String
	) {
		shop (basketId: $basketId) {
			id
			transactionId: checkoutAsync (visitorId: $visitorId)
		}
	}
`;

const depositCheckoutMutation = gql`
	mutation depositCheckout(
		$basketId: String,
		$amount: Money!,
		$nonce: String!,
		$savePaymentMethod: Boolean,
		$deviceData: String,
		$visitorId: String
	) {
		shop (basketId: $basketId) {
			id
			transactionId: doNoncePaymentDepositAndCheckoutAsync(
				amount: $amount,
				nonce: $nonce,
				savePaymentMethod: $savePaymentMethod,
				deviceData: $deviceData,
				visitorId: $visitorId
			)
		}
	}
`;

interface CheckoutData {
	shop: {
		id: string,
		transactionId: string,
	} | null,
}

function creditCheckout(apollo: ApolloClient<any>, context?: DefaultContext) {
	return callShopMutation<CheckoutData>(apollo, {
		mutation: creditCheckoutMutation,
		context,
		variables: {
			visitorId: getVisitorID(),
		},
	}, 0);
}

interface DepositCheckoutOptions {
	apollo: ApolloClient<any>,
	braintree: DropInWrapper,
	amount: string,
	context?: DefaultContext,
}

interface DepositCheckoutResult {
	paymentType: string,
	mutation: Promise<CheckoutData>,
}

async function depositCheckout({
	apollo,
	braintree,
	amount,
	context,
}: DepositCheckoutOptions): Promise<DepositCheckoutResult> {
	try {
		const paymentMethod = await braintree.requestPaymentMethod();
		if (!paymentMethod) {
			throw new ShopError(
				{ code: 'shop.dropinNoPaymentMethod' },
				'No payment method returned from braintree dropin',
			);
		}

		const { nonce, deviceData, type } = paymentMethod;
		return {
			paymentType: type,
			mutation: callShopMutation<CheckoutData>(apollo, {
				mutation: depositCheckoutMutation,
				context,
				variables: {
					nonce,
					amount,
					savePaymentMethod: false, // save payment methods handled by braintree drop in UI
					deviceData,
					visitorId: getVisitorID(),
				},
			}, 0),
		};
	} catch (e) {
		throw parseShopError(e);
	}
}

async function trackSuccess(
	apollo: ApolloClient<any>,
	checkoutId: string,
	paymentType: string,
	context?: DefaultContext,
) {
	try {
		// get transaction data
		const transactionData = await getCheckoutTrackingData(
			apollo,
			checkoutId,
			paymentType,
			context,
		);

		// track transaction
		trackTransaction(transactionData);

		// wait long enough for tracking to complete
		await wait(800);
	} catch (e) {
		// eslint-disable-next-line no-console
		console.error('Error tracking transaction', e);
		// TODO: send error to sentry
	}
}

export type ValetInviter = {
	inviterId: string,
	invitationUrl: string,
};

export interface OneTimeCheckoutOptions {
	apollo: ApolloClient<any>,
	braintree?: DropInWrapper,
	emailAddress?: string,
	emailOptIn?: boolean,
	valetInviter?: ValetInviter,
	deactivateRedirect?: boolean,
	context?: DefaultContext,
}

export async function executeOneTimeCheckout({
	apollo,
	braintree,
	emailAddress,
	emailOptIn,
	valetInviter,
	deactivateRedirect,
	context,
}: OneTimeCheckoutOptions) {
	// do pre-checkout validation
	// TODO: promo guest checkout validation
	await validatePreCheckout({
		apollo,
		emailAddress,
		emailOptIn,
		valetInviter,
		context,
	});

	const creditNeeded = await creditAmountNeeded(apollo, context);
	const creditRequired = numeral(creditNeeded).value() > 0;

	if (creditRequired && !braintree) {
		throw new ShopError({ code: 'shop.dropinRequired' }, 'Braintree dropin required for credit deposit checkout');
	}

	// initiate async checkout
	let data: CheckoutData;
	let paymentType = '';
	if (creditRequired) {
		const checkoutResult = await depositCheckout({
			apollo,
			braintree,
			amount: creditNeeded,
			context,
		});
		paymentType = checkoutResult.paymentType;
		data = await checkoutResult.mutation;
	} else {
		data = await creditCheckout(apollo, context);
	}
	const transactionId = data?.shop?.transactionId;

	// wait on checkout to complete
	const result = await pollForFinishedCheckout({
		apollo,
		transactionSagaId: transactionId,
		timeout: 300000, // five minutes
		context,
	});

	// handle errors
	if (result.errors?.length) {
		throw parseShopError(result.errors[0]);
	}

	// track success
	const checkoutId = result.data?.checkoutStatus?.receipt?.checkoutId;
	await trackSuccess(apollo, checkoutId, paymentType, context);

	// if redirect is deactivated, return transaction result
	if (deactivateRedirect) {
		return result;
	}

	// TODO: redirect needs to handle challenge completion parameters

	// redirect to thanks page
	let redirectUrl = `/checkout/post-purchase?kiva_transaction_id=${checkoutId}`;
	if (valetInviter?.inviterId) {
		redirectUrl += `&valet_inviter=${valetInviter.inviterId}`;
	}
	await redirectTo(redirectUrl);
}

export interface OneTimeCheckoutForGivingFundResult {
	data: {
		checkoutStatus: any
		donation: any
		givingFund: {
			id: string,
		}
	} | null,
	errors?: any,
}

export interface OneTimeCheckoutForGivingFundOptions {
	amount: string,
	apollo: ApolloClient<any>,
	braintree?: DropInWrapper,
	emailAddress?: string,
	emailOptIn?: boolean,
	// Exactly one of `fundTarget` (standard giving fund) or `savedSearchId` (custom
	// category fund) identifies which fund to create; enforced at runtime below.
	fundTarget?: string,
	savedSearchId?: string,
	name?: string,
	userId?: string,
	useKivaCredit?: boolean,
	context?: DefaultContext,
}

// Execute a one-time checkout for a giving fund
// This function handles the creation of a giving fund, pre-checkout validation, and the checkout process for a donation to that fund.
// It returns the result of the checkout process, which includes transaction details.
// pre-checkout validation must be performed before creating the giving fund to create a user record for visitors.
export async function executeOneTimeCheckoutForGivingFund({
	amount,
	apollo,
	braintree,
	emailAddress,
	emailOptIn,
	fundTarget,
	savedSearchId,
	name,
	userId,
	useKivaCredit = true,
	context,
}: OneTimeCheckoutForGivingFundOptions): Promise<OneTimeCheckoutForGivingFundResult> {
	// do pre-checkout validation
	await validatePreCheckout({
		apollo,
		emailAddress,
		emailOptIn,
		context,
	});

	// Exactly one of fundTarget / savedSearchId is required to identify the fund.
	if (!fundTarget && !savedSearchId) {
		throw new ShopError(
			{ code: 'shop.givingFundIdentifierRequired' },
			'executeOneTimeCheckoutForGivingFund requires either fundTarget or savedSearchId',
		);
	}

	// Create giving fund — custom category fund when a saved search is supplied,
	// otherwise a standard giving fund. Both return `{ id }`, so everything downstream
	// keys off `givingFundResult.id` and stays unchanged.
	const givingFundResult = savedSearchId
		? await addCustomGivingFund({
			apollo,
			savedSearchId,
			name,
			userId: userId ? `${userId}` : undefined,
			context,
		})
		: await addGivingFund({
			apollo,
			// guaranteed present by the runtime guard above when savedSearchId is absent
			fundTarget: fundTarget as string,
			userId: userId ? `${userId}` : undefined,
			context,
		});

	const metadata = `campaignId: ${givingFundResult.id}`;

	const donationResult = await setTipDonation({
		amount,
		metadata,
		apollo,
		context,
	});

	// Default is to use Kiva credit for checkout so no need to add it, only remove it.
	if (!useKivaCredit) {
		await removeKivaCredit(apollo, context);
	}

	const creditNeeded = await creditAmountNeeded(apollo, context);
	const creditRequired = numeral(creditNeeded).value() > 0;

	if (creditRequired && !braintree) {
		throw new ShopError({ code: 'shop.dropinRequired' }, 'Braintree dropin required for credit deposit checkout');
	}

	// initiate async checkout
	let data: CheckoutData;
	let paymentType = '';
	if (creditRequired) {
		const checkoutResult = await depositCheckout({
			apollo,
			braintree,
			amount: creditNeeded,
			context,
		});
		paymentType = checkoutResult.paymentType;
		data = await checkoutResult.mutation;
	} else {
		data = await creditCheckout(apollo, context);
	}
	const transactionId = data?.shop?.transactionId;

	// wait on checkout to complete
	const result = await pollForFinishedCheckout({
		apollo,
		transactionSagaId: transactionId,
		timeout: 300000, // five minutes
		context,
	});

	// handle errors
	if (result.errors?.length) {
		throw parseShopError(result.errors[0]);
	}

	// track success
	const checkoutId = result.data?.checkoutStatus?.receipt?.checkoutId;
	await trackSuccess(apollo, checkoutId, paymentType, context);

	// return transaction result
	// combining checkout status and donation result and giving fund result
	const combinedResults = {
		data: {
			...result.data,
			checkoutStatus: {
				...result.data.checkoutStatus,
			},
			donation: {
				...donationResult,
			},
			givingFund: {
				id: givingFundResult.id,
			},
		},
		errors: result.errors ?? [],
	};
	return combinedResults as OneTimeCheckoutForGivingFundResult;
}
