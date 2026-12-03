import type { Country } from '../../countries/types';
import {
  BUCKET_STATUSES,
  type BucketStatus,
  type BucketStatusCounts,
  type FavouriteCountry,
} from '../../favourites/types/favourite.types';
import type { JournalEntry } from '../../journal/types';

export interface RegionStat {
  region: string;
  count: number;
  /** Share of saved countries in this region, 0–100. */
  percent: number;
}

export interface TravelStatistics {
  totalSaved: number;
  statusCounts: BucketStatusCounts;
  /** Share of saved countries in each status, 0–100 (rounded). */
  statusPercent: Record<BucketStatus, number>;
  /** Share of saved countries marked visited, 0–100 (rounded). */
  visitedPercent: number;
  journalCount: number;
  journalPhotoCount: number;
  /** Saved countries per region, largest first. */
  regions: RegionStat[];
  /** True when country data was missing, so regions may be incomplete. */
  regionsPending: boolean;
}

export const UNKNOWN_REGION = 'Unknown region';

function percent(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

/**
 * Derives every statistic from the source data. Nothing here is stored, so
 * the numbers cannot drift from favourites, statuses or the journal.
 */
export function computeTravelStatistics(
  favourites: readonly FavouriteCountry[],
  journalEntries: Readonly<Record<string, JournalEntry>>,
  countries: readonly Country[] | undefined,
): TravelStatistics {
  const totalSaved = favourites.length;
  const statusCounts: BucketStatusCounts = {
    want_to_visit: 0,
    planning: 0,
    visited: 0,
  };
  for (const favourite of favourites) {
    statusCounts[favourite.bucketStatus] += 1;
  }

  const statusPercent = Object.fromEntries(
    BUCKET_STATUSES.map(status => [
      status,
      percent(statusCounts[status], totalSaved),
    ]),
  ) as Record<BucketStatus, number>;

  const byCode = new Map((countries ?? []).map(c => [c.cca3, c]));
  const regionCounts = new Map<string, number>();
  for (const favourite of favourites) {
    const region = byCode.get(favourite.countryCode)?.region ?? UNKNOWN_REGION;
    regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
  }
  const regions = [...regionCounts.entries()]
    .map(([region, count]) => ({
      region,
      count,
      percent: percent(count, totalSaved),
    }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        // Unknown always sorts last among equals.
        Number(a.region === UNKNOWN_REGION) -
          Number(b.region === UNKNOWN_REGION) ||
        a.region.localeCompare(b.region, 'en'),
    );

  const entries = Object.values(journalEntries);

  return {
    totalSaved,
    statusCounts,
    statusPercent,
    visitedPercent: statusPercent.visited,
    journalCount: entries.length,
    journalPhotoCount: entries.filter(entry => !!entry.photoUri).length,
    regions,
    regionsPending: totalSaved > 0 && !countries,
  };
}
