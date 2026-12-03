import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../../app/store';
import { countriesApi } from '../../countries/api/countriesApi';
import { selectAllFavourites } from '../../favourites/store/favouritesSelectors';
import { computeTravelStatistics } from '../utils/travelStatistics';

const selectCountriesQuery = countriesApi.endpoints.getCountries.select();
const selectCatalog = (state: RootState) => selectCountriesQuery(state).data;
const selectJournalEntryMap = (state: RootState) => state.journal.entries;

/**
 * Memoized travel statistics. Recomputes only when favourites (including
 * bucket statuses), journal entries or the cached country catalogue change.
 * Because favourites and journal are reset on logout and re-hydrated per
 * user, switching accounts recomputes from the new user's data.
 */
export const selectTravelStatistics = createSelector(
  [selectAllFavourites, selectJournalEntryMap, selectCatalog],
  computeTravelStatistics,
);
