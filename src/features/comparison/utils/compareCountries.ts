import type { Country, CountryDetails } from '../../countries/types';
import {
  formatArea,
  formatCurrency,
  formatPopulation,
} from '../../countries/utils/countryDetails';

/** Feather icon names used by comparison rows. */
export type ComparisonIcon =
  | 'map-pin'
  | 'award'
  | 'globe'
  | 'compass'
  | 'users'
  | 'maximize'
  | 'message-circle'
  | 'dollar-sign'
  | 'clock';

export interface ComparisonRow {
  key: string;
  label: string;
  icon: ComparisonIcon;
  left: string;
  right: string;
  /**
   * Which side holds the larger numeric value, for population and area.
   * `null` when values are equal, missing, or not numeric.
   */
  leader: 'left' | 'right' | null;
}

export const UNAVAILABLE = 'Unavailable';

function joinOrUnavailable(values: readonly string[]) {
  return values.length > 0 ? values.join(', ') : UNAVAILABLE;
}

function textOrUnavailable(value: string | null | undefined) {
  return value && value.trim() ? value : UNAVAILABLE;
}

function leaderOf(left: number | null, right: number | null) {
  if (left === null || right === null || left === right) {
    return null;
  }
  return left > right ? 'left' : 'right';
}

/**
 * Builds the side-by-side fact rows for two countries. Missing data is shown
 * as "Unavailable" rather than empty cells so rows never collapse.
 */
export function buildComparisonRows(
  left: CountryDetails,
  right: CountryDetails,
): ComparisonRow[] {
  const row = (
    key: string,
    label: string,
    icon: ComparisonIcon,
    pick: (country: CountryDetails) => string,
    leader: ComparisonRow['leader'] = null,
  ): ComparisonRow => ({
    key,
    label,
    icon,
    left: pick(left),
    right: pick(right),
    leader,
  });

  return [
    row('capital', 'Capital', 'map-pin', c => joinOrUnavailable(c.capitals)),
    row('official', 'Official name', 'award', c =>
      textOrUnavailable(c.officialName),
    ),
    row('region', 'Region', 'globe', c => textOrUnavailable(c.region)),
    row('subregion', 'Subregion', 'compass', c =>
      textOrUnavailable(c.subregion),
    ),
    row(
      'population',
      'Population',
      'users',
      c => formatPopulation(c.population),
      leaderOf(left.population, right.population),
    ),
    row(
      'area',
      'Area',
      'maximize',
      c => formatArea(c.area),
      leaderOf(left.area, right.area),
    ),
    row('languages', 'Languages', 'message-circle', c =>
      joinOrUnavailable(c.languages),
    ),
    row('currencies', 'Currencies', 'dollar-sign', c =>
      joinOrUnavailable(c.currencies.map(formatCurrency)),
    ),
    row('timezones', 'Time zones', 'clock', c =>
      joinOrUnavailable(c.timezones),
    ),
  ];
}

/**
 * Ratio between two numeric values as a short human sentence, e.g.
 * "Canada is 26.4× larger than Japan". Returns null when not comparable.
 */
export function describeRatio(
  metric: 'area' | 'population',
  left: Country,
  right: Country,
): string | null {
  const a = left[metric];
  const b = right[metric];
  if (a === null || b === null || a <= 0 || b <= 0 || a === b) {
    return null;
  }
  const [big, small, bigValue, smallValue] =
    a > b ? [left, right, a, b] : [right, left, b, a];
  const ratio = bigValue / smallValue;
  const formatted =
    ratio >= 10 ? Math.round(ratio).toString() : ratio.toFixed(1);
  const noun = metric === 'area' ? 'larger' : 'more populous';
  return `${big.commonName} is ${formatted}× ${noun} than ${small.commonName}`;
}

/** Search the catalogue for the picker, excluding an already chosen code. */
export function searchCountries(
  countries: readonly Country[],
  query: string,
  excludeCode: string | null,
): Country[] {
  const q = query.trim().toLowerCase();
  return countries
    .filter(
      country =>
        country.cca3 !== excludeCode &&
        (!q ||
          country.commonName.toLowerCase().includes(q) ||
          country.officialName?.toLowerCase().includes(q) ||
          country.cca3.toLowerCase() === q),
    )
    .sort((a, b) => a.commonName.localeCompare(b.commonName, 'en'));
}

export interface ComparisonSelection {
  left: string | null;
  right: string | null;
}

/**
 * Applies a pick to one side, refusing to put the same country on both
 * sides. Returns the unchanged selection when the pick would duplicate.
 */
export function selectSide(
  selection: ComparisonSelection,
  side: 'left' | 'right',
  code: string,
): ComparisonSelection {
  const other = side === 'left' ? selection.right : selection.left;
  if (other === code) {
    return selection;
  }
  return { ...selection, [side]: code };
}

export function swapSelection(
  selection: ComparisonSelection,
): ComparisonSelection {
  return { left: selection.right, right: selection.left };
}

/** Initial selection from route params, dropping invalid or duplicate codes. */
export function initialSelection(
  leftCode: string | null | undefined,
  rightCode: string | null | undefined,
): ComparisonSelection {
  const left = leftCode ?? null;
  const right = rightCode && rightCode !== left ? rightCode : null;
  return { left, right };
}
