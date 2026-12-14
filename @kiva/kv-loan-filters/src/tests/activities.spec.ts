import activities from '../activities';
import filterUtils from '../filterUtils';

const allFacets = {
	activityFacets: [
		{ id: 61, name: 'Pigs', __typename: 'Activity' },
		{ id: 62, name: 'Poultry', __typename: 'Activity' },
	],
};

describe('activities.ts', () => {
	describe('default', () => {
		it('should be registered', () => {
			expect(filterUtils.filters.activityId).toBe(activities);
		});

		describe('getFlssFilter', () => {
			it('should handle missing', () => {
				expect(activities.getFlssFilter({})).toEqual({});
			});

			it('should handle empty', () => {
				expect(activities.getFlssFilter({ activityId: [] })).toEqual({});
			});

			it('should return filters', () => {
				expect(activities.getFlssFilter({ activityId: [1] })).toEqual({ activityId: { any: [1] } });
			});
		});

		describe('getValidatedSearchState', () => {
			it('should handle undefined, missing and wrong type', () => {
				expect(activities.getValidatedSearchState(undefined)).toEqual({ activityId: [] });
				expect(activities.getValidatedSearchState({})).toEqual({ activityId: [] });
				expect(activities.getValidatedSearchState({ activityId: 'abc' })).toEqual({ activityId: [] });
			});

			it('should keep unique positive integers within the GraphQL Int range', () => {
				expect(activities.getValidatedSearchState({ activityId: [61, 61, '62', -1, 0, 4.5, 2147483648, 62] }))
					.toEqual({ activityId: [61, 62] });
			});
		});

		describe('getFilterChips', () => {
			it('should name one chip per activity, in state order', () => {
				expect(activities.getFilterChips({ activityId: [62, 61] }, allFacets))
					.toEqual([{ id: 62, name: 'Poultry' }, { id: 61, name: 'Pigs' }]);
			});

			it('should skip ids with no matching facet', () => {
				expect(activities.getFilterChips({ activityId: [61, 999] }, allFacets)).toEqual([{ id: 61, name: 'Pigs' }]);
			});

			it('should handle missing facets and state', () => {
				expect(activities.getFilterChips({ activityId: [61] }, {})).toEqual([]);
				expect(activities.getFilterChips({ activityId: [61] }, undefined)).toEqual([]);
				expect(activities.getFilterChips(undefined, allFacets)).toEqual([]);
			});

			it('should handle unvalidated state that is not an array', () => {
				expect(activities.getFilterChips({ activityId: { none: [61] } }, allFacets)).toEqual([]);
			});
		});

		describe('getRemovedFacet', () => {
			it('should remove one value', () => {
				expect(activities.getRemovedFacet({ activityId: [61, 62] }, { id: 62 })).toEqual({ activityId: [61] });
			});

			it('should handle missing', () => {
				expect(activities.getRemovedFacet(undefined, { id: 1 })).toEqual({ activityId: [] });
			});
		});

		describe('getFilterFromQuery', () => {
			it('should handle missing and null', () => {
				expect(activities.getFilterFromQuery({})).toEqual({ activityId: [] });
				expect(activities.getFilterFromQuery({ activity: null })).toEqual({ activityId: [] });
			});

			it('should read one id', () => {
				expect(activities.getFilterFromQuery({ activity: '34' })).toEqual({ activityId: [34] });
			});

			it('should read comma-separated and repeated params', () => {
				expect(activities.getFilterFromQuery({ activity: '61, 62,,' })).toEqual({ activityId: [61, 62] });
				expect(activities.getFilterFromQuery({ activity: ['61', '62'] })).toEqual({ activityId: [61, 62] });
			});

			it('should keep positive integers within the GraphQL Int range only', () => {
				expect(activities.getFilterFromQuery({ activity: 'abc,12,-3,4.5,+7,0,2147483648' }))
					.toEqual({ activityId: [12] });
			});

			it('should ignore other spellings of the param', () => {
				expect(activities.getFilterFromQuery({ activityId: '61', activityIds: '62' })).toEqual({ activityId: [] });
			});
		});

		describe('getQueryFromFilter', () => {
			it('should handle missing and empty', () => {
				expect(activities.getQueryFromFilter({})).toEqual({});
				expect(activities.getQueryFromFilter({ activityId: [] })).toEqual({});
			});

			it('should round trip', () => {
				const state = { activityId: [61, 62] };

				expect(activities.getQueryFromFilter(state)).toEqual({ activity: '61,62' });
				expect(activities.getFilterFromQuery(activities.getQueryFromFilter(state))).toEqual(state);
			});
		});
	});
});
