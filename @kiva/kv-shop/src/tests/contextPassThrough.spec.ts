/** @jest-environment-options {"url": "https://localhost/"} */
import { createBasket } from '../basket';
import {
	applyKivaCredit,
	applyPromoCredit,
	removeKivaCredit,
	removePromoCredit,
} from '../basketCredits';
import { addKivaCardToBasket, KivaCardDeliveryTypeEnum, setTipDonation } from '../basketItems';
import { watchBasketTotals } from '../basketTotals';
import { getCheckoutStatus, pollForFinishedCheckout } from '../checkoutStatus';
import { addCustomGivingFund, addGivingFund } from '../givingFunds';
import { getPromoFromBasket } from '../managedAccount';
import { executeOneTimeCheckout, executeOneTimeCheckoutForGivingFund } from '../oneTimeCheckout';
import { getCheckoutTrackingData, getReceiptItems, getReceiptTotals } from '../receipt';
import { checkSubscriptionStatus, executeNewSubscriptionCheckout } from '../subscriptionCheckout';
import { trackTransactionEvent } from '../trackTransaction';
import { getClientToken } from '../useBraintreeDropIn';
import { validatePreCheckout } from '../validatePreCheckout';

jest.mock('@kiva/kv-analytics', () => ({
	...jest.requireActual('@kiva/kv-analytics'),
	trackTransaction: jest.fn(),
}));
jest.mock('../util/poll', () => ({
	...jest.requireActual('../util/poll'),
	wait: jest.fn().mockResolvedValue(undefined),
}));

const callerContext = { headers: { 'x-caller': 'kv-shop-test' } };

function makeResponses(overrides = {}) {
	return {
		createNewBasketForUser: { data: { shop: { id: 'shop', createBasket: 'basket-1' } } },
		applyKivaCredit: { data: { shop: { id: 'shop', addCreditByType: true } } },
		removeKivaCredit: { data: { shop: { id: 'shop', removeCreditByType: true } } },
		applyPromoCredit: { data: { shop: { id: 'shop', addCreditByType: true } } },
		removePromoCredit: { data: { shop: { id: 'shop', removeCreditByType: true } } },
		promoCampaign: { data: { shop: { id: 'shop', promoCampaign: null } } },
		setTipDonation: { data: { shop: { id: 'shop', updateDonation: { id: 1 } } } },
		AddKivaCardToBasket: { data: { shop: { id: 'shop', addKivaCardToBasket: true } } },
		basketTotals: { data: { shop: null } },
		checkoutStatus: { data: { checkoutStatus: { status: 'COMPLETED', receipt: { checkoutId: '123' } } } },
		AddGivingFund: { data: { addGivingFund: { id: 'fund-1' } } },
		AddCustomGivingFund: { data: { addCustomGivingFund: { id: 'fund-1' } } },
		creditAmountNeeded: { data: { shop: { id: 'shop', basket: { id: 'basket', totals: { creditAmountNeeded: '0.00' } } } } },
		creditCheckout: { data: { shop: { id: 'shop', transactionId: 'transaction-1' } } },
		depositCheckout: { data: { shop: { id: 'shop', transactionId: 'transaction-1' } } },
		ftdStatus: { data: { my: { id: 1, userAccount: { id: 1, isFirstTimeDepositor: false } } } },
		receiptItems: { data: { shop: { id: 'shop', receipt: { id: 'receipt', items: { totalCount: 0, values: [] } } } } },
		receiptTotals: { data: { shop: { id: 'shop', receipt: { id: 'receipt', totals: { depositTotals: { depositTotal: '0.00' } } } } } },
		subscriptionStatus: { data: { my: { id: 1, subscriptions: { totalCount: 0 }, autoDeposit: { id: null, isSubscriber: false } } } },
		createAutoDepositSubscription: { data: { my: { createAutoDeposit: { id: 1 } } } },
		trackTransaction: { data: { shop: { id: 'shop', trackTransaction: true } } },
		getClientToken: { data: { shop: { id: 'shop', getClientToken: 'token' } } },
		validatePreCheckout: { data: { shop: { id: 'shop', validatePreCheckout: [] } } },
		...overrides,
	};
}

function operationName(options) {
	return (options.query ?? options.mutation).definitions[0].name.value;
}

function makeRecordingApollo(responses = makeResponses()) {
	const calls = [];
	const respond = (options) => {
		calls.push(options);
		return responses[operationName(options)];
	};
	const apollo = {
		query: jest.fn(async (options) => respond(options)),
		mutate: jest.fn(async (options) => respond(options)),
		watchQuery: jest.fn((options) => {
			const result = respond(options);
			return {
				subscribe: ({ next }) => next(result),
				fetchMore: jest.fn(),
			};
		}),
	};
	return { apollo: apollo as any, calls };
}

function expectEveryCallToCarryCallerContext(calls, expectedOperations: string[]) {
	expect(calls.map(operationName)).toEqual(expectedOperations);
	expect(calls.map((options) => options.context)).toEqual(
		expectedOperations.map(() => expect.objectContaining(callerContext)),
	);
}

test('createBasket passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await createBasket(apollo, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['createNewBasketForUser']);
});

test('applyKivaCredit passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await applyKivaCredit(apollo, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['applyKivaCredit']);
});

test('removeKivaCredit passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await removeKivaCredit(apollo, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['removeKivaCredit']);
});

test('applyPromoCredit passes the context from its options to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await applyPromoCredit(apollo, {
		variables: { creditType: 'promo', redemptionCode: 'code' },
		context: callerContext,
	} as any);

	expectEveryCallToCarryCallerContext(calls, ['applyPromoCredit']);
});

test('removePromoCredit passes the context from its options to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await removePromoCredit(apollo, {
		variables: { creditType: 'promo', redemptionCode: 'code' },
		context: callerContext,
	} as any);

	expectEveryCallToCarryCallerContext(calls, ['removePromoCredit']);
});

test('getPromoFromBasket passes the context from its options to its query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getPromoFromBasket(apollo, { variables: { basketId: 'basket-1' }, context: callerContext } as any);

	expectEveryCallToCarryCallerContext(calls, ['promoCampaign']);
});

test('setTipDonation passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await setTipDonation({ amount: 5, apollo, context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['setTipDonation']);
});

test('addKivaCardToBasket passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await addKivaCardToBasket({
		apollo,
		context: callerContext,
		kivaCard: { deliveryType: KivaCardDeliveryTypeEnum.Email, giftAmount: 25, recipient: {} },
	});

	expectEveryCallToCarryCallerContext(calls, ['AddKivaCardToBasket']);
});

test('watchBasketTotals passes the caller context to its watched query', () => {
	const { apollo, calls } = makeRecordingApollo();

	watchBasketTotals(apollo, { context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['basketTotals']);
});

test('getCheckoutStatus passes the caller context to its query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getCheckoutStatus({ apollo, transactionSagaId: 'transaction-1', context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['checkoutStatus']);
});

test('pollForFinishedCheckout passes the caller context to each status query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await pollForFinishedCheckout({ apollo, transactionSagaId: 'transaction-1', context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['checkoutStatus']);
});

test('addGivingFund passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await addGivingFund({ apollo, fundTarget: 'women', context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['AddGivingFund']);
});

test('addCustomGivingFund passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await addCustomGivingFund({ apollo, savedSearchId: 'search-1', context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['AddCustomGivingFund']);
});

test('getReceiptItems passes the caller context to its watched query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getReceiptItems(apollo, 123, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['receiptItems']);
});

test('getReceiptTotals passes the caller context to its query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getReceiptTotals(apollo, 123, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['receiptTotals']);
});

test('getCheckoutTrackingData passes the caller context to every query it makes', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getCheckoutTrackingData(apollo, '123', 'card', callerContext);

	expectEveryCallToCarryCallerContext(calls, ['ftdStatus', 'receiptItems', 'receiptTotals']);
});

test('checkSubscriptionStatus passes the caller context to its query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await checkSubscriptionStatus(apollo, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['subscriptionStatus']);
});

test('executeNewSubscriptionCheckout passes the caller context to every call it makes', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await executeNewSubscriptionCheckout({
		amount: '10.00',
		apollo,
		context: callerContext,
		donateAmount: '1.00',
		paymentMethod: { nonce: 'nonce', deviceData: 'device' } as any,
	});

	expectEveryCallToCarryCallerContext(calls, ['subscriptionStatus', 'createAutoDepositSubscription']);
});

test('trackTransactionEvent passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await trackTransactionEvent({ apollo, transactionId: 123, context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['trackTransaction']);
});

test('getClientToken passes the caller context to its query', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await getClientToken(apollo, callerContext);

	expectEveryCallToCarryCallerContext(calls, ['getClientToken']);
});

test('validatePreCheckout passes the caller context to its mutation', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await validatePreCheckout({ apollo, context: callerContext });

	expectEveryCallToCarryCallerContext(calls, ['validatePreCheckout']);
});

test('executeOneTimeCheckout passes the caller context to every call of a credit checkout', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await executeOneTimeCheckout({ apollo, deactivateRedirect: true, context: callerContext });

	expectEveryCallToCarryCallerContext(calls, [
		'validatePreCheckout',
		'creditAmountNeeded',
		'creditCheckout',
		'checkoutStatus',
		'ftdStatus',
		'receiptItems',
		'receiptTotals',
	]);
});

test('executeOneTimeCheckout passes the caller context to every call of a deposit checkout', async () => {
	const { apollo, calls } = makeRecordingApollo(makeResponses({
		creditAmountNeeded: { data: { shop: { id: 'shop', basket: { id: 'basket', totals: { creditAmountNeeded: '10.00' } } } } },
	}));
	const braintree = {
		requestPaymentMethod: jest.fn().mockResolvedValue({ nonce: 'nonce', deviceData: 'device', type: 'CreditCard' }),
	} as any;

	await executeOneTimeCheckout({
		apollo,
		braintree,
		deactivateRedirect: true,
		context: callerContext,
	});

	expectEveryCallToCarryCallerContext(calls, [
		'validatePreCheckout',
		'creditAmountNeeded',
		'depositCheckout',
		'checkoutStatus',
		'ftdStatus',
		'receiptItems',
		'receiptTotals',
	]);
});

test('executeOneTimeCheckoutForGivingFund passes the caller context to every call it makes', async () => {
	const { apollo, calls } = makeRecordingApollo();

	await executeOneTimeCheckoutForGivingFund({
		amount: '5.00',
		apollo,
		context: callerContext,
		fundTarget: 'women',
		useKivaCredit: false,
	});

	expectEveryCallToCarryCallerContext(calls, [
		'validatePreCheckout',
		'AddGivingFund',
		'setTipDonation',
		'removeKivaCredit',
		'creditAmountNeeded',
		'creditCheckout',
		'checkoutStatus',
		'ftdStatus',
		'receiptItems',
		'receiptTotals',
	]);
});
