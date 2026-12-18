import { gql, type ApolloClient, type DefaultContext } from '@apollo/client/core';
import { getVisitorID } from './util/visitorId';
import { parseShopError } from './shopError';

export const addGivingFundMutation = gql`
	mutation AddGivingFund($fund: GivingFundInput!) {
		addGivingFund(fund: $fund) {
			id
		}
	}
`;

export interface AddGivingFundData {
	addGivingFund: {
		id: string,
	} | null,
}

export interface AddGivingFundOptions {
	apollo: ApolloClient<any>,
	userId?: string,
	organizationId?: string,
	fundTarget: string,
	context?: DefaultContext,
}

export async function addGivingFund({
	apollo,
	fundTarget,
	userId,
	organizationId,
	context,
}: AddGivingFundOptions) {
	const fund = {
		userId,
		target: fundTarget,
		visitorId: getVisitorID(),
		...(organizationId ? { organizationId } : {}),
	};

	// call mutation, return AddGivingFundData type
	const result = await apollo.mutate({
		mutation: addGivingFundMutation,
		context,
		variables: {
			fund,
		},
	});
	if (result.errors) {
		const errors = result.errors.map((error) => parseShopError(error));
		// return the first error
		throw errors[0];
	}

	return result.data?.addGivingFund;
}

export const addCustomGivingFundMutation = gql`
	mutation AddCustomGivingFund($fund: CustomGivingFundInput!) {
		addCustomGivingFund(fund: $fund) {
			id
		}
	}
`;

export interface AddCustomGivingFundData {
	addCustomGivingFund: {
		id: string,
	} | null,
}

export interface AddCustomGivingFundOptions {
	apollo: ApolloClient<any>,
	savedSearchId: string,
	name?: string,
	userId?: string,
	organizationId?: string,
	context?: DefaultContext,
}

export async function addCustomGivingFund({
	apollo,
	savedSearchId,
	name,
	userId,
	organizationId,
	context,
}: AddCustomGivingFundOptions) {
	const fund = {
		userId,
		savedSearchId,
		visitorId: getVisitorID(),
		...(name ? { name } : {}),
		...(organizationId ? { organizationId } : {}),
	};

	// call mutation, return AddCustomGivingFundData type
	const result = await apollo.mutate({
		mutation: addCustomGivingFundMutation,
		context,
		variables: {
			fund,
		},
	});
	if (result.errors) {
		const errors = result.errors.map((error) => parseShopError(error));
		// return the first error
		throw errors[0];
	}

	return result.data?.addCustomGivingFund;
}
