import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  configure,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { act } from 'react';
import { Provider } from 'react-redux';
import { createAppStore } from '../src/app/store';
import { leaveSession, signIn } from '../src/features/auth/session';
import { normalizeCountries } from '../src/features/countries/api/normalizeCountries';
import { countriesApi } from '../src/features/countries/api/countriesApi';
import {
  addFavourite,
  hydrateFavourites,
  removeFavourite,
  updateBucketStatus,
} from '../src/features/favourites/store/favouritesSlice';
import {
  createJournalEntry,
  deleteJournalEntry,
  hydrateJournal,
} from '../src/features/journal/store/journalSlice';
import type { JournalEntry } from '../src/features/journal/types';
import { TravelStatisticsScreen } from '../src/features/statistics/screens/TravelStatisticsScreen';
import { selectTravelStatistics } from '../src/features/statistics/store/statisticsSelectors';
import {
  computeTravelStatistics,
  UNKNOWN_REGION,
} from '../src/features/statistics/utils/travelStatistics';
import { api } from '../src/services/api';
import { ThemeProvider } from '../src/theme/theme';
import { countryRecords } from '../test-fixtures/countries';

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

const T = '2026-12-03T08:00:00.000Z';
const catalog = normalizeCountries(countryRecords)!;

function entry(countryCode: string, photo = false): JournalEntry {
  return {
    countryCode,
    note: 'Note',
    photoUri: photo ? `file:///data/journal/${countryCode}.jpg` : null,
    createdAt: T,
    updatedAt: T,
  };
}

function signedInStore(userId = 1) {
  const store = createAppStore();
  store.dispatch(
    signIn({
      user: { id: userId, username: 'u', firstName: 'Ada', lastName: 'L' },
      expiresAt: Date.now() + 60_000,
    }),
  );
  store.dispatch(hydrateFavourites([]));
  store.dispatch(hydrateJournal({ userId, entries: [] }));
  return store;
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => jest.restoreAllMocks());

describe('computeTravelStatistics', () => {
  it('returns zeros without dividing by zero when nothing is saved', () => {
    const stats = computeTravelStatistics([], {}, catalog);
    expect(stats).toMatchObject({
      totalSaved: 0,
      statusCounts: { want_to_visit: 0, planning: 0, visited: 0 },
      statusPercent: { want_to_visit: 0, planning: 0, visited: 0 },
      visitedPercent: 0,
      journalCount: 0,
      journalPhotoCount: 0,
      regions: [],
      regionsPending: false,
    });
  });

  it('counts statuses, percentages, journal entries and regions', () => {
    const stats = computeTravelStatistics(
      [
        { countryCode: 'JPN', savedAt: T, bucketStatus: 'visited' },
        { countryCode: 'LKA', savedAt: T, bucketStatus: 'planning' },
        { countryCode: 'CAN', savedAt: T, bucketStatus: 'want_to_visit' },
        { countryCode: 'XXX', savedAt: T, bucketStatus: 'visited' },
      ],
      { JPN: entry('JPN', true), LKA: entry('LKA') },
      catalog,
    );
    expect(stats.totalSaved).toBe(4);
    expect(stats.statusCounts).toEqual({
      want_to_visit: 1,
      planning: 1,
      visited: 2,
    });
    expect(stats.statusPercent).toEqual({
      want_to_visit: 25,
      planning: 25,
      visited: 50,
    });
    expect(stats.visitedPercent).toBe(50);
    expect(stats.journalCount).toBe(2);
    expect(stats.journalPhotoCount).toBe(1);
    expect(stats.regions).toEqual([
      { region: 'Asia', count: 2, percent: 50 },
      { region: 'Americas', count: 1, percent: 25 },
      { region: UNKNOWN_REGION, count: 1, percent: 25 },
    ]);
  });

  it('flags regions as pending when the catalogue is not loaded', () => {
    const stats = computeTravelStatistics(
      [{ countryCode: 'JPN', savedAt: T, bucketStatus: 'visited' }],
      {},
      undefined,
    );
    expect(stats.regionsPending).toBe(true);
    expect(stats.visitedPercent).toBe(100);
  });
});

describe('selectTravelStatistics', () => {
  it('updates when favourites, statuses and journal entries change', () => {
    const store = signedInStore();
    const read = () => selectTravelStatistics(store.getState());

    store.dispatch(addFavourite({ countryCode: 'JPN', savedAt: T }));
    store.dispatch(addFavourite({ countryCode: 'LKA', savedAt: T }));
    expect(read().totalSaved).toBe(2);
    expect(read().statusCounts.want_to_visit).toBe(2);

    store.dispatch(
      updateBucketStatus({ countryCode: 'JPN', bucketStatus: 'visited' }),
    );
    expect(read().statusCounts).toEqual({
      want_to_visit: 1,
      planning: 0,
      visited: 1,
    });
    expect(read().visitedPercent).toBe(50);

    store.dispatch(
      createJournalEntry({
        countryCode: 'JPN',
        note: 'Cherry blossoms',
        photoUri: null,
        timestamp: T,
      }),
    );
    expect(read().journalCount).toBe(1);
    store.dispatch(deleteJournalEntry('JPN'));
    expect(read().journalCount).toBe(0);

    store.dispatch(removeFavourite('JPN'));
    expect(read().totalSaved).toBe(1);
    expect(read().visitedPercent).toBe(0);
  });

  it('is memoized while inputs are unchanged', () => {
    const store = signedInStore();
    store.dispatch(addFavourite({ countryCode: 'JPN', savedAt: T }));
    const first = selectTravelStatistics(store.getState());
    expect(selectTravelStatistics(store.getState())).toBe(first);
  });

  it('clears the previous user data when the session ends', () => {
    const store = signedInStore(1);
    store.dispatch(addFavourite({ countryCode: 'JPN', savedAt: T }));
    store.dispatch(
      createJournalEntry({
        countryCode: 'JPN',
        note: 'Private',
        photoUri: null,
        timestamp: T,
      }),
    );
    store.dispatch(leaveSession());
    const stats = selectTravelStatistics(store.getState());
    expect(stats.totalSaved).toBe(0);
    expect(stats.journalCount).toBe(0);
    expect(store.getState().favourites.hydrated).toBe(false);
    expect(store.getState().journal.userId).toBeNull();
  });

  it('groups regions from the cached country catalogue', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify(countryRecords)),
      );
    const store = signedInStore();
    store.dispatch(addFavourite({ countryCode: 'CAN', savedAt: T }));
    expect(selectTravelStatistics(store.getState()).regionsPending).toBe(true);
    await store.dispatch(countriesApi.endpoints.getCountries.initiate());
    expect(selectTravelStatistics(store.getState()).regions).toEqual([
      { region: 'Americas', count: 1, percent: 100 },
    ]);
  });
});

describe('TravelStatisticsScreen', () => {
  type Props = ComponentProps<typeof TravelStatisticsScreen>;

  function renderScreen(store: ReturnType<typeof createAppStore>) {
    jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify(countryRecords)),
      );
    const navigation = { navigate: jest.fn() };
    const view = render(
      <Provider store={store}>
        <ThemeProvider>
          <TravelStatisticsScreen
            navigation={navigation as unknown as Props['navigation']}
            route={{ key: 's', name: 'TravelStatistics' } as Props['route']}
          />
        </ThemeProvider>
      </Provider>,
    );
    track(view, store);
    return navigation;
  }

  it('shows an empty state with a working Explore action', () => {
    const navigation = renderScreen(signedInStore());
    expect(screen.getByText('No travel statistics yet')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: 'Explore Countries' }));
    expect(navigation.navigate).toHaveBeenCalledWith('Home', {
      screen: 'Discover',
    });
  });

  it('renders live statistics and region bars', async () => {
    const store = signedInStore();
    store.dispatch(addFavourite({ countryCode: 'JPN', savedAt: T }));
    store.dispatch(addFavourite({ countryCode: 'CAN', savedAt: T }));
    store.dispatch(
      updateBucketStatus({ countryCode: 'JPN', bucketStatus: 'visited' }),
    );
    const navigation = renderScreen(store);

    expect(
      screen.getByLabelText(/^50 percent of saved countries visited/),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Saved countries: 2')).toBeOnTheScreen();
    expect(screen.getByLabelText('Visited: 1, 50 percent')).toBeOnTheScreen();
    expect(
      await screen.findByLabelText('Asia: 1 country, 50 percent'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Americas: 1 country, 50 percent'),
    ).toBeOnTheScreen();

    act(() => {
      store.dispatch(
        updateBucketStatus({ countryCode: 'CAN', bucketStatus: 'visited' }),
      );
    });
    expect(
      screen.getByLabelText(/^100 percent of saved countries visited/),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: 'Visited: 2' }));
    expect(navigation.navigate).toHaveBeenCalledWith('BucketList');
  });
});
