/* eslint-disable no-underscore-dangle */
import {
	gql,
	type ApolloClient,
	type ApolloQueryResult,
	type DefaultContext,
} from '@apollo/client/core';
import { combineHandledErrors } from '@kiva/kv-apollo-client/links/errorReporting';
import { resolveFTDStatus, type FTDLookupResult, type TransactionData } from '@kiva/kv-analytics';
import { getCookieValue } from './util/cookie';
import { getVisitorID } from './util/visitorId';

async function getFTDLookup(apollo: ApolloClient<any>, context?: DefaultContext): Promise<FTDLookupResult | null> {
	return apollo.query({
		query: gql`
			query ftdStatus {
				my {
					id
					userAccount {
						id
						isFirstTimeDepositor
					}
				}
			}
		`,
		// A guest's lookup is an authentication error, which the resolver needs to see, not a throw.
		// The error is never cached, and host pages have usually cached a guest's `my` as null
		// already, so the lookup always goes to the network.
		errorPolicy: 'all',
		fetchPolicy: 'network-only',
		context: {
			...context,
			handledErrors: combineHandledErrors('api.authenticationRequired', context?.handledErrors),
		},
	}).catch(() => null); // FTD status is optional, so a failed lookup mustn't drop the purchase tracking
}

interface ReceiptItem {
	id: string,
	price: string,
	__typename: string,
	isTip?: boolean,
	isUserEdited?: boolean,
}

interface ReceiptItemsData {
	shop: {
		id: string,
		receipt: {
			id: string,
			items: {
				totalCount: number,
				values: ReceiptItem[],
			} | null,
		} | null,
	} | null,
}

export async function getReceiptItems(
	apollo: ApolloClient<any>,
	checkoutId: number,
	context?: DefaultContext,
): Promise<ReceiptItem[]> {
	return new Promise((resolve, reject) => {
		const limit = 100;
		let offset = 0;
		const observer = apollo.watchQuery<ReceiptItemsData>({
			query: gql`
				query receiptItems($checkoutId: Int, $visitorId: String, $limit: Int, $offset: Int) {
					shop {
						id
						receipt(checkoutId: $checkoutId, visitorId: $visitorId) {
							id
							items(limit: $limit, offset: $offset) {
								totalCount
								values {
									id
									price
									__typename

									... on Donation {
										id
										isTip
										isUserEdited
									}
								}
							}
						}
					}
				}
			`,
			variables: {
				checkoutId,
				visitorId: getVisitorID(),
				limit,
				offset,
			},
			context,
		});

		let items: ReceiptItem[] = [];
		const handleResult = async (result: ApolloQueryResult<ReceiptItemsData>) => {
			const total = result.data?.shop?.receipt?.items?.totalCount;
			items = items.concat(result.data?.shop?.receipt?.items?.values);
			if (total > offset + limit) {
				offset += limit;
				const nextResult = await observer.fetchMore({
					variables: {
						offset,
					},
				});
				try {
					handleResult(nextResult);
				} catch (e) {
					reject(e);
				}
			} else {
				resolve(items);
			}
		};

		observer.subscribe({
			next: handleResult,
			error: (error) => {
				reject(error);
			},
		});
	});
}

export async function getReceiptTotals(apollo: ApolloClient<any>, checkoutId: number, context?: DefaultContext) {
	const result = await apollo.query({
		query: gql`
			query receiptTotals($checkoutId: Int, $visitorId: String) {
				shop {
					id
					receipt(checkoutId: $checkoutId, visitorId: $visitorId) {
						id
						totals {
							loanReservationTotal
							donationTotal
							kivaCardTotal
							itemTotal
							kivaCreditAppliedTotal
							depositTotals {
								depositTotal
							}
						}
					}
				}
			}
		`,
		variables: {
			checkoutId,
			visitorId: getVisitorID(),
		},
		context,
	});
	return result.data?.shop?.receipt?.totals;
}

export async function getCheckoutTrackingData(
	apollo: ApolloClient<any>,
	checkoutId: string,
	paymentType: string,
	context?: DefaultContext,
): Promise<TransactionData> {
	const checkoutIdInt = parseInt(checkoutId, 10);
	const [ftdLookup, items, totals] = await Promise.all([
		getFTDLookup(apollo, context),
		getReceiptItems(apollo, checkoutIdInt, context),
		getReceiptTotals(apollo, checkoutIdInt, context),
	]);

	const loans = items.filter((item) => item.__typename === 'LoanReservation');
	const donations = items.filter((item) => item.__typename === 'Donation');
	const kivaCards = items.filter((item) => item.__typename === 'KivaCard');
	const depositTotal = totals.depositTotals?.depositTotal ?? '0.00';
	const isFTD = resolveFTDStatus(ftdLookup, getCookieValue, depositTotal);

	return {
		transactionId: checkoutId,
		itemTotal: totals.itemTotal,

		// Loan reservations
		loans,
		loanCount: loans.length,
		loanTotal: totals.loanReservationTotal,

		// Donations
		donations: donations.map(({ id, price, __typename }) => ({ id, price, __typename })),
		donationTotal: totals.donationTotal,
		isTip: donations.every((donation) => donation.isTip),
		isUserEdited: donations.some((donation) => donation.isUserEdited),

		// Kiva Cards
		kivaCards,
		kivaCardCount: kivaCards.length,
		kivaCardTotal: totals.kivaCardTotal,

		// Credit & deposit
		kivaCreditAppliedTotal: totals.kivaCreditAppliedTotal,
		depositTotal,
		paymentType,
		isFTD,
	};
}
