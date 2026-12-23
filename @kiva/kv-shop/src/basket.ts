import { gql, type ApolloClient, type DefaultContext } from '@apollo/client/core';
import { getCookieValue, setCookieValue } from './util/cookie';
import { parseShopError } from './shopError';
import { BASKET_EXPIRED_CODES } from './basketErrors';

export function getBasketID() {
	return getCookieValue('kvbskt');
}

export function setBasketID(basketId) {
	setCookieValue('kvbskt', basketId, 'path=/;secure;');
}

async function createBasketHelper(apollo: ApolloClient<any>, context?: DefaultContext): Promise<string | null> {
	try {
		return apollo.mutate({
			mutation: gql`mutation createNewBasketForUser { shop { id createBasket } }`,
			context,
		}).then(({ data }) => {
			const newBasketId = data.shop?.createBasket ?? null;
			if (newBasketId) {
				setBasketID(newBasketId);
			}
			return newBasketId;
		});
	} catch (error) {
		throw parseShopError(error);
	}
}

let activeBasketCreationQuery: Promise<string | null> | null = null;
export async function createBasket(apollo: ApolloClient<any>, context?: DefaultContext): Promise<string | null> {
	// Only allow one basket creation query at a time
	if (activeBasketCreationQuery) {
		return activeBasketCreationQuery;
	}
	// Create a new basket
	activeBasketCreationQuery = createBasketHelper(apollo, context).finally(() => {
		activeBasketCreationQuery = null;
	});
	return activeBasketCreationQuery;
}

export function hasBasketExpired(error) {
	const errorCode = error?.code ?? error?.extensions?.code ?? error?.name ?? '';
	return BASKET_EXPIRED_CODES.includes(errorCode);
}
