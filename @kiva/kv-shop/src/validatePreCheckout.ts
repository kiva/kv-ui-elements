import { gql, type ApolloClient, type DefaultContext } from '@apollo/client/core';
import { callShopMutation } from './shopQueries';
import { getVisitorID } from './util/visitorId';
import { ShopError, parseShopError } from './shopError';
import type { ValetInviter } from './oneTimeCheckout';

export const validatePreCheckoutMutation = gql`
	mutation validatePreCheckout(
		$basketId: String,
		$email: String,
		$visitorId: String,
		$emailOptIn: Boolean,
		$inviter: InviterInput
	) {
	shop (basketId: $basketId) {
		id
		validatePreCheckout (email: $email, visitorId: $visitorId, emailOptIn: $emailOptIn, inviter: $inviter) {
			error
			success
			value
		}
	}
}`;

export interface ValidatePreCheckoutData {
	shop: {
		id: string,
		validatePreCheckout: Array<{
			error: string,
			success: boolean,
			value: string,
		}>,
	} | null,
}

export interface ValidatePreCheckoutOptions {
	apollo: ApolloClient<any>,
	emailAddress?: string,
	emailOptIn?: boolean,
	valetInviter?: ValetInviter,
	context?: DefaultContext,
}

export async function validatePreCheckout({
	apollo,
	emailAddress,
	emailOptIn,
	valetInviter,
	context,
}: ValidatePreCheckoutOptions) {
	const data = await callShopMutation<ValidatePreCheckoutData>(apollo, {
		mutation: validatePreCheckoutMutation,
		context,
		variables: {
			visitorId: getVisitorID(),
			email: emailAddress,
			emailOptIn,
			inviter: valetInviter,
		},
	}, 0);
	const results = data?.shop?.validatePreCheckout;
	const errors = results.filter(({ success }) => !success).map((result) => parseShopError(result));
	if (errors.length) {
		const aggregate = new ShopError({ code: 'shop.failedCheckoutValidation' });
		aggregate.aggregateErrors(errors);
		throw aggregate;
	}
}
