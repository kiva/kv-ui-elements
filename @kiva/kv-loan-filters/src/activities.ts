import { getIntegersFromQueryParam, getValidatedIntegers } from './passThroughUtils';

export const facetsKey = 'activityId';

export const stateKey = 'activityId';

export const getUiConfig = (options) => ({
	type: undefined,
	hasAccordion: undefined,
	title: undefined,
	shouldDisplayTitle: false,
	itemHeaderKey: undefined,
	placeholder: undefined,
	facetsKey,
	stateKey,
	eventAction: undefined,
	allOptionsTitle: undefined,
	valueMap: undefined,
	isPercentage: false,
	displayedUnit: undefined,
	...options,
});

export default {
	stateKey,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
	getOptions: (allFacets: any = {}, filteredFacets: any = {}) => ([]),
	showSavedSearch: () => (false),
	getFilterChips: (loanSearchState, allFacets) => (
		Array.isArray(loanSearchState?.activityId) ? loanSearchState.activityId : []
	).flatMap((id) => {
		const facet = allFacets?.activityFacets?.find((f) => f?.id === id);
		return facet ? [{ id: facet.id, name: facet.name }] : [];
	}),
	getRemovedFacet: (loanSearchState, facet) => ({
		activityId: (loanSearchState?.activityId ?? []).filter((id) => id !== facet?.id),
	}),
	getSavedSearch: () => ({}),
	getFlssFilter: (loanSearchState) => ({
		...(loanSearchState?.activityId?.length && { activityId: { any: loanSearchState.activityId } }),
	}),
	getValidatedSearchState: (loanSearchState) => ({
		activityId: getValidatedIntegers(loanSearchState?.activityId),
	}),
	getFilterFromQuery: (query) => ({ activityId: getIntegersFromQueryParam(query?.activity) }),
	getQueryFromFilter: (loanSearchState) => ({
		...(loanSearchState?.activityId?.length && { activity: loanSearchState.activityId.join() }),
	}),
};
