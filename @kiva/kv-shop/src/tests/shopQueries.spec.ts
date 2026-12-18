/** @jest-environment-options {"url": "https://localhost/"} */
import { gql, type ApolloClient } from '@apollo/client/core';
import { callShopMutation, callShopQuery, watchShopQuery } from '../shopQueries';

const updateLoanReservation = gql`mutation updateLoanReservation($basketId: String) { shop { id } }`;
const basketTotals = gql`query basketTotals($basketId: String) { shop { id } }`;
const basketExpiredErrors = [
	{ message: 'Invalid basket', code: 'shop.invalidBasketId' },
	{ message: 'Basket required', extensions: { code: 'shop.basketRequired' } },
	{ message: 'Already checked out', code: 'shop.alreadyCheckedOut' },
];
const otherError = { message: 'Other', extensions: { code: 'api.unknown' } };

function expiredBasketResult() {
	return { data: null, errors: [{ code: 'shop.invalidBasketId' }] };
}

function createBasketResult(basketId: string) {
	return { data: { shop: { id: 'shop', createBasket: basketId } } };
}

describe('shopQueries.ts', () => {
	describe('callShopMutation', () => {
		it('creates a new basket for each expired basket retry', async () => {
			const mutate = jest.fn()
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(createBasketResult('basket-1'))
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(createBasketResult('basket-2'))
				.mockResolvedValueOnce({ data: { shop: { id: 'shop' } } });
			const apollo = { mutate } as unknown as ApolloClient<any>;

			const data = await callShopMutation(apollo, { mutation: updateLoanReservation });

			const reservationBasketIds = mutate.mock.calls
				.filter(([options]) => options.mutation === updateLoanReservation)
				.map(([options]) => options.variables.basketId);
			expect(mutate).toHaveBeenCalledTimes(5);
			expect(reservationBasketIds).toEqual(['', 'basket-1', 'basket-2']);
			expect(data).toEqual({ shop: { id: 'shop' } });
		});

		it('passes the basket expired codes as handledErrors while retries remain and none on the last attempt', async () => {
			const mutate = jest.fn()
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(createBasketResult('basket-1'))
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(createBasketResult('basket-2'))
				.mockResolvedValueOnce(expiredBasketResult());
			const apollo = { mutate } as unknown as ApolloClient<any>;

			await expect(callShopMutation(apollo, { mutation: updateLoanReservation }))
				.rejects.toMatchObject({ code: 'shop.invalidBasketId' });

			const [first, second, last] = mutate.mock.calls
				.filter(([options]) => options.mutation === updateLoanReservation)
				.map(([options]) => options.context?.handledErrors);
			expect(first({ errors: [...basketExpiredErrors, otherError] })).toEqual(basketExpiredErrors);
			expect(second({ errors: [...basketExpiredErrors, otherError] })).toEqual(basketExpiredErrors);
			expect(last).toBeUndefined();
		});

		it('keeps the caller handledErrors and other context keys while retries remain', async () => {
			const mutate = jest.fn().mockResolvedValueOnce({ data: { shop: { id: 'shop' } } });
			const apollo = { mutate } as unknown as ApolloClient<any>;

			await callShopMutation(apollo, {
				mutation: updateLoanReservation,
				context: { headers: { 'x-test': '1' }, handledErrors: 'api.unknown' },
			});

			const { context } = mutate.mock.calls[0][0];
			expect(context.headers).toEqual({ 'x-test': '1' });
			expect(context.handledErrors({ errors: [...basketExpiredErrors, otherError] }))
				.toEqual([...basketExpiredErrors, otherError]);
		});

		it('passes the caller context unchanged when no retries remain', async () => {
			const mutate = jest.fn().mockResolvedValueOnce({ data: { shop: { id: 'shop' } } });
			const apollo = { mutate } as unknown as ApolloClient<any>;
			const context = { handledErrors: 'api.unknown' };

			await callShopMutation(apollo, { mutation: updateLoanReservation, context }, 0);

			expect(mutate.mock.calls[0][0].context).toBe(context);
		});

		it('passes the caller context to the basket it creates for a retry', async () => {
			const mutate = jest.fn()
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(createBasketResult('basket-1'))
				.mockResolvedValueOnce({ data: { shop: { id: 'shop' } } });
			const apollo = { mutate } as unknown as ApolloClient<any>;
			const context = { headers: { 'x-test': '1' } };

			await callShopMutation(apollo, { mutation: updateLoanReservation, context });

			const createBasketCall = mutate.mock.calls.find(([options]) => options.mutation !== updateLoanReservation);
			expect(createBasketCall[0].context).toBe(context);
		});
	});

	describe('callShopQuery', () => {
		it('passes the basket expired codes as handledErrors while retries remain and none on the last attempt', async () => {
			const query = jest.fn()
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(expiredBasketResult())
				.mockResolvedValueOnce(expiredBasketResult());
			const mutate = jest.fn()
				.mockResolvedValueOnce(createBasketResult('basket-1'))
				.mockResolvedValueOnce(createBasketResult('basket-2'));
			const apollo = { query, mutate } as unknown as ApolloClient<any>;

			await expect(callShopQuery(apollo, { query: basketTotals }))
				.rejects.toMatchObject({ code: 'shop.invalidBasketId' });

			const [first, second, last] = query.mock.calls.map(([options]) => options.context?.handledErrors);
			expect(first({ errors: [...basketExpiredErrors, otherError] })).toEqual(basketExpiredErrors);
			expect(second({ errors: [...basketExpiredErrors, otherError] })).toEqual(basketExpiredErrors);
			expect(last).toBeUndefined();
		});
	});

	describe('watchShopQuery', () => {
		it('passes the caller context to the basket it creates for a retry', async () => {
			const subscribe = jest.fn();
			const mutate = jest.fn().mockResolvedValueOnce(createBasketResult('basket-1'));
			const watchQuery = jest.fn(() => ({ subscribe, refetch: jest.fn(), variables: {} }));
			const apollo = { mutate, watchQuery } as unknown as ApolloClient<any>;
			const context = { headers: { 'x-test': '1' } };

			watchShopQuery(apollo, { query: basketTotals, context }).subscribe({ next: jest.fn(), error: jest.fn() });
			const errorFn = subscribe.mock.calls[0][1];
			errorFn({ graphQLErrors: basketExpiredErrors });
			await new Promise(process.nextTick);

			expect(mutate.mock.calls[0][0].context).toBe(context);
		});
	});
});
