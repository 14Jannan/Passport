import {
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { createAppStore } from '../src/app/store';
import { normalizeCountries } from '../src/features/countries/api/normalizeCountries';
import { normalizeCountryDetails } from '../src/features/countries/api/normalizeCountries';
import { CompareCountriesScreen } from '../src/features/comparison/screens/CompareCountriesScreen';
import {
  buildComparisonRows,
  describeRatio,
  initialSelection,
  searchCountries,
  selectSide,
  swapSelection,
} from '../src/features/comparison/utils/compareCountries';
import { formatArea } from '../src/features/countries/utils/countryDetails';
import { api } from '../src/services/api';
import { ThemeProvider } from '../src/theme/theme';
import { countryRecords } from '../test-fixtures/countries';
import { japanDetails } from '../test-fixtures/countryDetails';

configure({ asyncUtilTimeout: 5000 });
// Multi-step screen journeys can exceed the 5 s default on busy CI runners.
jest.setTimeout(20_000);

const cleanups: (() => void)[] = [];
afterEach(() => {
  while (cleanups.length) {
    cleanups.pop()!();
  }
});

function track(
  view: { unmount: () => void },
  store: ReturnType<typeof createAppStore>,
) {
  cleanups.push(() => {
    view.unmount();
    store.dispatch(api.util.resetApiState());
  });
}

const sriLankaDetails = {
  ...countryRecords[0],
  languages: { sin: 'Sinhala', tam: 'Tamil' },
  currencies: { LKR: { name: 'Sri Lankan rupee', symbol: 'Rs' } },
  timezones: ['UTC+05:30'],
  continents: ['Asia'],
};

const japan = normalizeCountryDetails(japanDetails, 'JPN')!;
const sriLanka = normalizeCountryDetails(sriLankaDetails, 'LKA')!;
const catalog = normalizeCountries(countryRecords)!;

describe('comparison utilities', () => {
  it('builds every compared fact with formatted values', () => {
    const rows = buildComparisonRows(japan, sriLanka);
    expect(rows.map(row => row.key)).toEqual([
      'capital',
      'official',
      'region',
      'subregion',
      'population',
      'area',
      'languages',
      'currencies',
      'timezones',
    ]);
    const byKey = Object.fromEntries(rows.map(row => [row.key, row]));
    expect(byKey.capital).toMatchObject({
      left: 'Tokyo',
      right: 'Sri Jayawardenepura Kotte',
    });
    expect(byKey.area.left).toBe(formatArea(377930));
    expect(byKey.area.leader).toBe('left');
    expect(byKey.population.leader).toBe('left');
    expect(byKey.languages.right).toBe('Sinhala, Tamil');
    expect(byKey.currencies.left).toBe('Japanese yen (JPY) · ¥');
    expect(byKey.timezones.right).toBe('UTC+05:30');
  });

  it('shows Unavailable for missing data and no leader for missing numbers', () => {
    const antarctica = normalizeCountryDetails(
      { cca3: 'ATA', name: { common: 'Antarctica' } },
      'ATA',
    )!;
    const rows = buildComparisonRows(antarctica, japan);
    const byKey = Object.fromEntries(rows.map(row => [row.key, row]));
    for (const key of [
      'capital',
      'official',
      'region',
      'subregion',
      'population',
      'area',
      'languages',
      'currencies',
      'timezones',
    ]) {
      expect(byKey[key].left).toBe('Unavailable');
    }
    expect(byKey.population.leader).toBeNull();
    expect(describeRatio('area', antarctica, japan)).toBeNull();
  });

  it('describes size ratios between two countries', () => {
    expect(describeRatio('area', sriLanka, japan)).toBe(
      'Japan is 5.8× larger than Sri Lanka',
    );
    expect(describeRatio('population', japan, japan)).toBeNull();
  });

  it('never selects the same country on both sides', () => {
    const start = { left: 'JPN', right: null };
    expect(selectSide(start, 'right', 'JPN')).toBe(start);
    expect(selectSide(start, 'right', 'LKA')).toEqual({
      left: 'JPN',
      right: 'LKA',
    });
    expect(selectSide({ left: 'JPN', right: 'LKA' }, 'left', 'LKA')).toEqual({
      left: 'JPN',
      right: 'LKA',
    });
    expect(initialSelection('JPN', 'JPN')).toEqual({
      left: 'JPN',
      right: null,
    });
  });

  it('swaps sides and searches while excluding the other selection', () => {
    expect(swapSelection({ left: 'JPN', right: null })).toEqual({
      left: null,
      right: 'JPN',
    });
    expect(searchCountries(catalog, 'sri', null).map(c => c.cca3)).toEqual([
      'LKA',
    ]);
    expect(searchCountries(catalog, '', 'JPN').map(c => c.cca3)).toEqual([
      'ATA',
      'CAN',
      'LKA',
    ]);
    expect(searchCountries(catalog, 'jpn', null).map(c => c.cca3)).toEqual([
      'JPN',
    ]);
  });
});

describe('CompareCountriesScreen', () => {
  type Props = ComponentProps<typeof CompareCountriesScreen>;

  function renderScreen(params?: { leftCode?: string; rightCode?: string }) {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async input => {
      const url = String(input instanceof Request ? input.url : input);
      if (url.includes('/alpha/JPN')) {
        return new Response(JSON.stringify(japanDetails));
      }
      if (url.includes('/alpha/LKA')) {
        return new Response(JSON.stringify(sriLankaDetails));
      }
      return new Response(JSON.stringify(countryRecords));
    });
    const store = createAppStore();
    const navigation = { navigate: jest.fn(), setOptions: jest.fn() };
    const view = render(
      <Provider store={store}>
        <ThemeProvider>
          <CompareCountriesScreen
            navigation={navigation as unknown as Props['navigation']}
            route={
              {
                key: 'compare',
                name: 'CompareCountries',
                params,
              } as Props['route']
            }
          />
        </ThemeProvider>
      </Provider>,
    );
    track(view, store);
    return { navigation };
  }

  afterEach(() => jest.restoreAllMocks());

  it('selects two different countries, compares, swaps and resets', async () => {
    const { navigation } = renderScreen();
    expect(screen.getByText('Choose two countries')).toBeOnTheScreen();

    fireEvent.press(
      await screen.findByRole('button', { name: 'Choose first country' }),
    );
    fireEvent.press(
      await screen.findByRole('button', { name: 'Choose Japan' }),
    );
    expect(screen.getByText('Choose one more country')).toBeOnTheScreen();

    fireEvent.press(
      screen.getByRole('button', { name: 'Choose second country' }),
    );
    // Japan is already on side A so it cannot be picked again.
    expect(screen.queryByRole('button', { name: 'Choose Japan' })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Choose Sri Lanka' }));

    expect(
      await screen.findByText('Sri Jayawardenepura Kotte'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Tokyo')).toBeOnTheScreen();
    expect(screen.getByText('Sinhala, Tamil')).toBeOnTheScreen();
    expect(
      screen.getByText('Japan is 5.8× larger than Sri Lanka'),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: 'Swap countries' }));
    expect(
      screen.getByRole('button', {
        name: 'Sri Lanka, first country. Tap to change',
      }),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: 'Open Japan details' }));
    expect(navigation.navigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'JPN',
    });

    fireEvent.press(screen.getByRole('button', { name: 'Reset countries' }));
    expect(screen.getByText('Choose two countries')).toBeOnTheScreen();
  });

  it('starts with the country passed from Country Details', async () => {
    renderScreen({ leftCode: 'jpn' });
    expect(
      await screen.findByRole('button', {
        name: 'Japan, first country. Tap to change',
      }),
    ).toBeOnTheScreen();
    expect(screen.getByText('Choose one more country')).toBeOnTheScreen();
  });

  it('shows a retry state when country details fail', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async input => {
        const url = String(input instanceof Request ? input.url : input);
        return url.includes('/alpha/')
          ? new Response('{}', { status: 500 })
          : new Response(JSON.stringify(countryRecords));
      });
    const store = createAppStore();
    const view = render(
      <Provider store={store}>
        <ThemeProvider>
          <CompareCountriesScreen
            navigation={{} as Props['navigation']}
            route={
              {
                key: 'compare',
                name: 'CompareCountries',
                params: { leftCode: 'JPN', rightCode: 'LKA' },
              } as Props['route']
            }
          />
        </ThemeProvider>
      </Provider>,
    );
    track(view, store);
    expect(
      await screen.findByText('Could not load comparison'),
    ).toBeOnTheScreen();
    const calls = fetch.mock.calls.length;
    fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(fetch.mock.calls.length).toBeGreaterThan(calls));
  });
});
