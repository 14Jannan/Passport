# Passport

Passport is a React Native application with an Expo development build for travel discovery and a personal travel journal. Passport is developed for IN3210 Mobile Applications Development, Assignment 2 (234088L).

**Tagline:** Explore the World. Capture the Journey.

| Item         | Detail                                                             |
| ------------ | ------------------------------------------------------------------ |
| Module       | IN3210 Mobile Applications Development — Assignment 2              |
| Index number | **234088L**                                                        |
| App          | Passport — Travel Discovery & Personal Travel Journal              |
| Platforms    | Android and iOS (React Native 0.86 with an Expo development build) |

## Features

**Compulsory:** login and registration with validation, secure session storage (Keychain/Keystore) and logout; REST Countries integration; Explore and Country Details; typed React Navigation; persistent favourites; **personal notes and photos** (camera or gallery, stored in app-private storage); loading, error and empty states; Redux Toolkit with RTK Query; TypeScript; Feather icons; automated tests.

**Selected extras (9):**

1. Country search
2. Region filters
3. Country sorting (name, population, area)
4. Travel bucket list (Want to Visit / Planning / Visited)
5. Travel journal tab
6. Persistent Light / Dark / System theme
7. Country comparison
8. Native country sharing
9. Travel statistics

## Technology stack

React Native 0.86, Expo 57 development client, TypeScript, Redux Toolkit + RTK Query, React Navigation 7 (native stack + bottom tabs), React Hook Form + Zod, AsyncStorage, react-native-keychain, react-native-image-picker, react-native-file-access, Feather icons (`@react-native-vector-icons/feather`), Jest + React Native Testing Library, ESLint, Prettier, GitHub Actions.

## APIs and limitations

- **DummyJSON auth** (`dummyjson.com/auth/*`): demo authentication. Registration is simulated and does not persist, so only existing DummyJSON users can sign in.
- **REST Countries v3.1** (served through a v3.1-compatible mirror configured in `countriesApi.ts`): the list endpoint returns summary fields only; languages, currencies and time zones come from the per-country `alpha/{code}` endpoint, which Comparison calls for both selected countries.
- **Wikipedia / Wikimedia**: famous places and their images; availability depends on the public API.
- **Unsplash**: curated hero photos for a subset of countries; other countries fall back to their flag.
- An internet connection is needed for first load; RTK Query caches responses for the session.

## Setup

1. Install Node.js 22.13 or newer (CI uses Node.js 24) and run `npm ci`.
2. For Android, install JDK 21 and Android Studio. Use SDK Manager to install Android SDK Platform 36, Build Tools 36.0.0, NDK 27.1.12297006, and CMake 3.22.1. Set `ANDROID_HOME` to the SDK directory and start an emulator or connect a device.
3. For iOS, use macOS with Xcode and its command-line tools. Run `bundle install` at the root, then run `bundle exec pod install` from `ios/`.
4. Run `npm run android` or `npm run ios` to build and install the Passport development app. After installation, use `npm start` to start Expo Metro for future sessions.
5. On a physical phone, join the same network as the development computer and scan the Expo terminal QR code with the installed Passport development build.

## Demo sign-in

On the login screen, select **Use demo credentials**, then select **Sign in**. The public DummyJSON example is username `emilys` and password `emilyspass`. An internet connection is required. After signing in, open **Profile** to see the authenticated profile and log out.

**Create a demo account** calls DummyJSON’s simulated registration endpoint. Use sample details and a unique dummy password. DummyJSON returns a temporary success response without saving the account, so the new credentials cannot authenticate. The app returns to login with a confirmation that explains this behavior. [DummyJSON users documentation](https://dummyjson.com/docs/users#users-add)

## Premium UI/UX & Design Identity

Passport uses the **Passport Explore — Premium Travel Editorial** visual identity, balancing adventurous exploration with sophisticated typography and rich destination photography.

### Color Tokens

Passport uses the **Passport Atlas** palette: warm parchment pages and ink-navy type in light mode ("Sunlit Atlas"), and a deep night-sky canvas with aurora teal and lantern gold in dark mode ("Midnight Atlas").

| Token             | Light Theme | Dark Theme | Purpose                                       |
| ----------------- | ----------- | ---------- | --------------------------------------------- |
| Background        | `#F6F0E4`   | `#0A0F1E`  | Parchment / midnight screen canvas            |
| Primary Surface   | `#FFFCF6`   | `#141B2E`  | Card backgrounds and sheets                   |
| Secondary Surface | `#EFE6D5`   | `#1E2740`  | Inset backgrounds, inputs and pills           |
| Primary Text      | `#13213C`   | `#F4EFE6`  | Headings and high-emphasis labels             |
| Secondary Text    | `#5E6B7E`   | `#9AA6BF`  | Subtitles, captions and metadata              |
| Primary           | `#0F766E`   | `#3DD9C1`  | Lagoon / aurora teal actions and active state |
| Primary Dark      | `#0B4F4A`   | `#22B3A0`  | High-contrast brand elements                  |
| Accent            | `#E5654A`   | `#FF8A6B`  | Passport-stamp coral, saved heart, badges     |
| Gold              | `#B7832A`   | `#F2C46D`  | Journal highlights, rank badges, kickers      |
| Stamp             | `#3B4CCA`   | `#8C9BFF`  | Passport-stamp ink for journal identity       |
| Soft Mint         | `#DCEEE6`   | `#16363A`  | Subtle highlights and tint surfaces           |
| Border            | `#E5DAC6`   | `#2A3452`  | Structural dividers and card borders          |
| Success           | `#2F855A`   | `#5FD3A0`  | Positive feedback and confirmations           |
| Error             | `#C53030`   | `#FF7A7A`  | Validation, destructive actions and failures  |

### Official Assignment Bonus Feature: Persistent Dark Mode & System Theme

Passport features complete **Light, Dark, and System appearance modes**:

- **Light:** Bright, clean, warm-neutral editorial aesthetic.
- **Dark:** Deep, immersive cinematic palette designed for low-light travel planning.
- **System:** Synchronizes automatically with the device's operating system color scheme using React Native's `Appearance` API.
- **Persistence:** Selected appearance mode is persisted across app restarts via `AsyncStorage` under `@passport/preferences/appearance`.

### Appearance Settings

Located in **Profile → Settings**:

- Segmented radio selector supporting Light, Dark, and System modes.
- Instant live updates across all mounted screens, navigation headers, floating tab bar, and system status bar without restarting the app or resetting navigation.
- A one-tap animated sun/moon toggle on the Explore hero switches between light and dark and persists the choice.

### Destination Photography & Attribution

Passport integrates curated travel photography from [Unsplash](https://unsplash.com) (licensed under the Unsplash License — free for commercial and non-commercial use):

- **Japan (`JPN`):** Chureito Pagoda & Mount Fuji by David Becker (`@becker_david`)
- **Sri Lanka (`LKA`):** Sigiriya Rock Fortress by Dylan Shaw (`@dylanshaw`)
- **France (`FRA`):** Eiffel Tower Twilight by Chris Karidis (`@chriskaridis`)
- **Canada (`CAN`):** Moraine Lake & Canadian Rockies by Kalep Tatu (`@kaleptatu`)
- **Australia (`AUS`):** Sydney Opera House by Dan Freeman (`@danfreemanphoto`)
- **Italy (`ITA`):** Roman Colosseum by David Kohler (`@dkohler`)
- **Switzerland (`CHE`):** Matterhorn Peak, Zermatt by Dino Reichmuth (`@dinoreichmuth`)
- **Brazil (`BRA`):** Christ the Redeemer & Sugarloaf by Agustin Diaz Gargiulo (`@agustindiazg`)
- **United States (`USA`):** Grand Canyon Sunset by Gerd Eichmann (`@gerdeichmann`)
- **United Kingdom (`GBR`):** Big Ben & Westminster by Eva Dang (`@evadan`)
- **Germany (`DEU`):** Neuschwanstein Castle by Daniel Seßler (`@danielsessler`)
- **Spain (`ESP`):** Sagrada Familia, Barcelona by Enes (`@enes`)
- **Egypt (`EGY`):** Great Pyramids of Giza by Simon Berger (`@simonberger`)
- **India (`IND`):** Taj Mahal Sunrise by Jovyn Chamb (`@jovynchamb`)
- **Greece (`GRC`):** Oia Santorini by Matthew Waring (`@matthewwaring`)
- **Iceland (`ISL`):** Aurora over Waterfalls by Jonatan Pie (`@jonatanpie`)
- **New Zealand (`NZL`):** Milford Sound by Tobias Keller (`@tobiasreich`)
- **Norway (`NOR`):** Fjord Reflections by Jarand K. Løkeland (`@jarand`)
- **Thailand (`THA`):** Phi Phi Islands by Sara Dubler (`@saradubler`)
- **South Africa (`ZAF`):** Table Mountain Sunset by Kobus van der Walt (`@kobus`)

For countries without curated photography, an elegant fallback combining the country's flag and thematic container is displayed.

### Famous places for every country

Country Details shows a **Famous places** gallery for all ~250 countries, not only the curated ones:

- Places come from English Wikipedia's `World Heritage Sites in …` and `Tourist attractions in …` categories via the MediaWiki search API (`src/features/countries/api/famousPlacesApi.ts`). A keyword search fills in countries with sparse categories. Lists, overview articles and the country's own article are filtered out, and only places with a lead photo are kept (up to 10, ranked by search relevance).
- Results are cached by RTK Query for an hour per country.
- Wikimedia rejects generic HTTP-client user agents with HTTP 403, so API calls send an identifying `User-Agent`. Photos are downloaded once into the app cache with the same header (`CommonsImage`) and displayed from disk.
- Cards snap horizontally; tapping one opens a full-screen, swipeable viewer with the description, a short Wikipedia extract, a "Read on Wikipedia" link and attribution (Wikimedia Commons / Wikipedia, CC BY-SA).
- Loading skeletons, a retry action on failure and a friendly empty state are included.

### Animations & Micro-Interactions

- **Trending carousel:** Explore opens with a snapping "Trending destinations" rail; the centred card scales up while neighbours shrink and dim, with animated progress dots.
- **Staggered entrances:** Country, journal and editor cards fade and lift into place (`FadeInView`).
- **Animated tab bar:** The focused tab icon springs up inside a tinted pill.
- **Reduced motion:** All new animations respect the OS reduce-motion setting (`useReducedMotion`).
- **Card Press Scale:** Spring micro-interaction (`Animated.spring`) providing tactile feedback on touch.
- **Heart Toggle Bounce:** Elastic sequence animation (`Animated.sequence`) when saving or removing favourites.
- **Image Fade-in:** Smooth opacity transition as destination photos resolve.
- **Floating Bottom Navigation:** Elevated navigation pill bar (`FloatingTabBar`) with safe-area spacing and active tab pill highlights.

## Authentication architecture

- React Hook Form and Zod validate input. The existing RTK Query service calls `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, and `POST /users/add` over HTTPS. The app parses responses and shows messages for validation, rejected credentials, and connectivity failures.
- `src/features/auth/services/authStorage.ts` stores tokens in iOS Keychain or Android Keystore-backed storage. Redux holds the profile and session status.
- Session lifecycle hook checks validity, refreshes tokens on startup or foreground transitions, and manages clean logout.

## Screens

Bottom navigation: **Explore, Favourites, Journal, Profile**. All other screens are typed routes in the authenticated native stack (`src/navigation/types.ts`), so every link has a back path.

| #   | Screen                   | Route              | Description                                                                      |
| --- | ------------------------ | ------------------ | -------------------------------------------------------------------------------- |
| 1   | Splash / Session Restore | —                  | Brand splash while the saved session is checked and refreshed                    |
| 2   | Login                    | `SignIn`           | Validated form, demo-credentials helper                                          |
| 3   | Register                 | `Register`         | DummyJSON registration simulation with validation feedback                       |
| 4   | Explore                  | tab `Discover`     | Greeting, theme toggle, trending carousel, search, region filters, sort, Compare |
| 5   | Favourites               | tab `Saved`        | Saved destinations with status badges and removal policy                         |
| 6   | Journal                  | tab `Journal`      | Journal stats and photo-rich entries                                             |
| 7   | Profile                  | tab `Profile`      | Travel summary counts and shortcuts to every secondary screen, logout            |
| 8   | Country Details          | `CountryDetails`   | Hero, favourite, share, travel planning, compare, journal, famous places         |
| 9   | Add/Edit Journal         | `JournalEditor`    | Note, camera/gallery photo, replace/remove, delete                               |
| 10  | Bucket List              | `BucketList`       | Status chips with counts, visited progress, status sheet                         |
| 11  | Compare Countries        | `CompareCountries` | Two searchable pickers, side-by-side facts, swap, reset                          |
| 12  | Travel Statistics        | `TravelStatistics` | Progress, status distribution, regional bar chart                                |
| 13  | Settings                 | `Settings`         | Light / Dark / System appearance                                                 |

## Country comparison

- Start from the **Compare** pill on Explore, the **Compare {country}** card on Country Details (pre-fills side A), or Profile.
- Each side opens a searchable picker modal (virtualised `FlatList`); the country already on the other side is excluded, and `selectSide` refuses duplicates as a second guard.
- Compared facts: capital, official name, region, subregion, population, area, languages, currencies and time zones. Population and area use locale formatting, the higher value gets a "Higher" pill, and a summary line states the ratio (for example "Japan is 5.8× larger than Sri Lanka"). Missing values show _Unavailable_.
- **Swap**, **Reset** and **Open details** for either country. Loading skeletons, a catalogue error state, a detail error with **Retry**, and empty states for zero or one selection.
- Layout: each fact is its own card with the label across the full width and the two values in equal columns, so values keep about half the screen even at 360 dp. Below 340 dp the selector cards stack.
- Code: `src/features/comparison/` (`utils/compareCountries.ts` holds the pure logic).

## Travel statistics

- Saved countries; Want to Visit, Planning and Visited counts; journal entries and photos; percentage of saved countries visited; status distribution with percentages; saved countries by region as a bar chart.
- Everything comes from one memoized selector, `selectTravelStatistics` (`src/features/statistics/store/statisticsSelectors.ts`), over favourites, journal entries and the cached RTK Query country catalogue. No counters are stored, so the numbers follow every favourite, status and journal change.
- Favourites and journal state are cleared when a session ends, and the next user's data is hydrated from their own storage keys, so statistics never mix accounts.
- Bars are plain `View`s animated with `Animated`; no chart library was added. Tiles open the related screen.

## Favourites

- Saved destinations are synchronized in Redux Toolkit (`favouritesSlice`) and persisted to AsyncStorage under user-scoped keys (`passport:favourites:<userId>`).
- Cross-user data isolation ensures switching accounts preserves independent wishlists.
- Saved-country cards show the bucket-list status; tapping the badge opens the status picker.
- Removal policy: a favourite without journal content is removed immediately. If it has a journal note or photo, the user is asked to confirm, and removing it also deletes the journal entry and its stored photo (`removeFavouriteAndJournal`). Journal content is never deleted silently.

## Travel bucket list

Every saved country carries exactly one travel status:

| Status            | Meaning                                                               |
| ----------------- | --------------------------------------------------------------------- |
| **Want to Visit** | A dream destination on the wishlist (default for every new favourite) |
| **Planning**      | The trip is actively being planned                                    |
| **Visited**       | The user has been there                                               |

### Status lifecycle

1. Saving a country creates its favourite with `bucketStatus: 'want_to_visit'`.
2. The status can be changed any number of times from the Bucket List, Country Details (Travel planning) or the Favourites card badge.
3. Removing the favourite removes its status too. Saving it again starts from Want to Visit. If the country has journal content, removal is confirmed first and the journal entry and photo are deleted with it.
4. Changing the status never touches the journal entry, so a country can be marked Visited and its notes and photos edited from the Bucket List.

No travel dates are stored or invented.

### State-management design

- The status lives on `FavouriteCountry.bucketStatus` in the existing `favouritesSlice`. There is no second status store, so a status can never exist without its favourite or disagree with it.
- `updateBucketStatus` ignores countries that are not saved. Unsaved countries in Country Details show **Add to Favourites** instead of a status control.
- Selectors: `selectBucketStatusCounts` and `selectFavouritesByStatus` (memoized with `createSelector`), plus `selectCountryBucketStatus`. Every screen reads from these, so counts, cards, badges and Country Details update together.
- `changeBucketStatus` (thunk) updates Redux, writes the user's favourites to storage, shows a success toast and, if the write fails, restores the previous status and shows an error.
- Hydration and automatic persistence of favourites run in a single `useFavouritesSync` hook mounted once in the tab navigator; `useFavourites` is now side-effect free.

### Persistence and migration

- Statuses are stored with the favourites under the existing per-user key `passport:favourites:<userId>`.
- On load, favourites saved before statuses existed, or with an unknown status, are migrated to Want to Visit instead of being dropped; invalid entries are skipped individually and duplicate country codes are collapsed so each country has one status.

### UI

- **Bucket List screen** (from Profile, Statistics or Country Details): "My Travel Bucket List — Dream it. Plan it. Explore it.", a visited-progress bar, three status chips with live counts, and photo-rich cards (journal photo, curated photo or flag) with flag, name, region, capital, status badge and **Change Status**, **Journal / Add Note** and **Details** actions.
- **BucketStatusSelector** (reusable): an animated segmented control for Country Details, and an option list with descriptions inside the **BucketStatusSheet** bottom sheet used by the Bucket List and Favourites.
- Empty states for no favourites and for each empty status, each with an action (Explore Countries, Change Status, View Favourites).
- Subtle animations (sliding segment indicator, badge pop on change, card press scale, staggered filter transitions) respect reduced motion. All colours come from the theme, so Light, Dark and System modes work.

| Bucket list (dark)                                                 | Status sheet                                              | Country Details                                                                     | Bucket list (light)                                                  | Favourites                                                                        |
| ------------------------------------------------------------------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Bucket list in dark mode](docs/screenshots/bucket-list-dark.png) | ![Status sheet](docs/screenshots/bucket-status-sheet.png) | ![Travel planning on Country Details](docs/screenshots/details-travel-planning.png) | ![Bucket list in light mode](docs/screenshots/bucket-list-light.png) | ![Status badge on a favourite card](docs/screenshots/favourites-status-badge.png) |

## Travel journal (Personal Notes & Photos)

Each favourite country can hold one journal entry with a short note, a photo, or both.

### Data model

```ts
interface JournalEntry {
  countryCode: string; // cca3
  note: string; // trimmed, max 500 characters
  photoUri: string | null; // file:// URI in app-private storage
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
```

No country metadata is stored; names and flags come from the countries cache.

### Architecture

- **State:** `journalSlice` (Redux Toolkit) keeps entries keyed by country code. Actions: `createJournalEntry`, `updateJournalEntry`, `setJournalPhoto`, `removeJournalPhoto`, `deleteJournalEntry`, `hydrateJournal`. Selectors: `selectJournalEntries` (newest first), `selectJournalEntryByCountry`, `selectJournalCount`. An entry left with neither note nor photo is pruned automatically.
- **Thunks:** `journalActions.ts` coordinates Redux, storage and files: `saveJournalEntry`, `deleteJournalEntryWithPhoto`, `removeFavouriteAndJournal` and `hydrateJournalForUser`. Every write is persisted before it counts as done; a failed write rolls Redux back to the previous snapshot and shows an error.
- **UI:** the Journal tab, the full-screen Journal Editor (`JournalEditor` route) and the Personal Journal panel on Country Details. Unsaved countries explain that they must be saved first and offer **Save to Favourites**.

### Persistence

- Metadata is stored in AsyncStorage under the per-user key `passport:journal:<userId>` as `{ "version": 1, "entries": [...] }`. The loader also accepts a bare array, drops invalid entries individually and treats corrupted JSON as an empty journal.
- Photo bytes are never stored in AsyncStorage. After the camera or gallery returns a temporary URI, the photo is validated and copied with `react-native-file-access` into `DocumentDir/journal/<userId>/` with a unique name such as `LKA-1732350000000-k3j9x2.jpg`. Only that persistent `file://` URI is saved.
- Replacement is safe: the new copy is written first, the entry is saved, and only then is the previous photo deleted. If saving fails, the old photo is kept.
- Unsaved copies are deleted when the editor closes without saving, and on every sign-in an orphan sweep removes files in the user's journal folder that no entry references.
- A missing photo file shows a theme-aware placeholder asking the user to replace it.

### Camera and gallery

- `react-native-image-picker` provides **Take Photo** (`launchCamera`) and **Choose from Gallery** (`launchImageLibrary`, one photo). Photos are resized on the picker side to at most 1600 px at 80% quality; files over 15 MB and non-image types are rejected.
- Cancellation returns to the editor quietly. Permission denial, missing camera hardware (for example emulators without a camera) and picker errors show clear messages instead of crashing.
- **Android:** the app does not declare `CAMERA`, so the picker uses the system camera intent and no runtime camera permission is requested. The gallery uses the system photo picker, so no broad storage permission is needed.
- **iOS:** `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription` are set in `Info.plist`. The library picker uses PHPicker, which supports limited-library access.

### Editor states

Empty editor, character counter, unsaved-changes guard on back navigation, photo picking and copying progress, saving with double-submit protection, success and error banners, delete confirmation, and missing-photo handling.

## Checks

```sh
npm ci
npm run lint
npm run typecheck
npm run format:check
npm run test:ci
```

Native modules are mocked in `jest.setup.js` (`react-native-image-picker`, `react-native-file-access`). Journal behaviour is covered by `__tests__/journal.test.tsx`; bucket-list state, persistence and UI by `__tests__/bucketList.test.ts` and `__tests__/bucketListScreen.test.tsx`.

For Android build verification, run `./gradlew :app:assembleDebug` from `android/` on macOS or Linux, or `./gradlew.bat :app:assembleDebug` from PowerShell on Windows.

Comparison and statistics are covered by `__tests__/comparison.test.tsx` and `__tests__/travelStatistics.test.tsx` (16 suites, 149 tests in total at the time of writing).

## GitHub Actions

- **Foundation CI** (`.github/workflows/ci.yml`) runs on pushes to `main` and `feature/**` and on pull requests: `npm ci`, lint, typecheck, Prettier check, Jest, and an Android `assembleDebug` build.
- **Android APK** (`.github/workflows/android-apk.yml`) is started manually (_Actions → Android APK → Run workflow_). The default `standalone` variant runs `assembleRelease` with the JavaScript bundle embedded so it installs and runs without Metro; `debug` builds the development client. Both are signed with the public React Native template debug keystore and are **not** production-signed releases. The APK is uploaded as a workflow artifact for 30 days.

## Source layout

- `src/app/` owns the Redux store and application lifecycle integration.
- `src/features/` owns screens, components, services, and state by feature.
- `src/navigation/` owns typed routes and the custom floating bottom tab navigator.
- `src/components/` contains reusable buttons, inputs, headers, and empty states.
- `src/theme/` contains design tokens, light/dark themes, `ThemeProvider`, and `useAppTheme`.
- `src/services/` contains the API base query and storage adapters.
- `src/features/comparison/` contains the Compare screen, picker modal, selector cards, fact table and pure comparison helpers.
- `src/features/statistics/` contains the statistics calculator, memoized selector, bar component and screen.
- `src/features/bucketList/` contains the Bucket List screen, status badge, selector, sheet and Travel planning section.
- `src/features/journal/` contains the journal model, slice, storage, photo services, thunks and screens.
- `src/hooks/` contains shared hooks such as `useReducedMotion`.

## Architecture: Redux Toolkit and RTK Query

- One store (`src/app/store.ts`) with `session`, `favourites`, `journal` and the RTK Query `api` slice.
- RTK Query (`src/services/api.ts`, `countriesApi.ts`, `authApi.ts`) owns all server data: caching, refetch on reconnect, and loading/error flags. Responses are validated with Zod and normalised before components see them.
- Slices hold only user-owned data (favourites with bucket status, journal entries). Persistence runs in single hooks (`useFavouritesSync`, `useJournalHydration`) mounted once inside the authenticated navigator, writing to user-scoped AsyncStorage keys.
- Derived values (counts, groupings, statistics) are memoized selectors, never stored state.

## Key decisions

1. **Bucket status lives on the favourite.** `FavouriteCountry.bucketStatus` instead of a separate slice, so a status cannot exist for a country that is not saved and removing a favourite removes its status in one step.
2. **Statistics are derived, not stored.** `selectTravelStatistics` combines favourites, journal and the cached catalogue with `createSelector`. Stored counters would need updating in every reducer and could drift.
3. **Comparison reuses the existing detail endpoint.** The summary list lacks languages, currencies and time zones, so Compare issues two cached `getCountryDetails` queries instead of adding another API or widening the list request for every Explore load.
4. **Per-user isolation at the store level.** Storage keys are scoped by user id, and the favourites and journal slices reset on `leaveSession`, so a second account never sees the first account's data even during hydration.
5. **Photos are copied into app-private storage.** Picker URIs are temporary, so the journal stores a `file://` copy under the app's document directory and deletes it with the entry.

## Screenshots

Captured from the running app on an Android emulator (Pixel 7 AVD, development build) on 3 December 2026. They are not mockups.

| Login (dark)                              | Explore (light)                                      | Explore (dark)                                     | Country Details                                                |
| ----------------------------------------- | ---------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| ![Login](docs/screenshots/login-dark.png) | ![Explore light](docs/screenshots/explore-light.png) | ![Explore dark](docs/screenshots/explore-dark.png) | ![Country Details](docs/screenshots/country-details-light.png) |

| Compare                                        | Compare facts                                        | Compare picker                                 | Journal with note and photo                    |
| ---------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| ![Compare](docs/screenshots/compare-light.png) | ![Compare facts](docs/screenshots/compare-facts.png) | ![Picker](docs/screenshots/compare-picker.png) | ![Journal](docs/screenshots/journal-light.png) |

| Statistics (light)                                   | Statistics charts                                 | Statistics (dark)                                        | Profile (light)                                | Profile (dark)                                     |
| ---------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------- |
| ![Statistics](docs/screenshots/statistics-light.png) | ![Charts](docs/screenshots/statistics-charts.png) | ![Statistics dark](docs/screenshots/statistics-dark.png) | ![Profile](docs/screenshots/profile-light.png) | ![Profile dark](docs/screenshots/profile-dark.png) |

Bucket list screenshots are in the Travel bucket list section above. The journal photo was taken with the emulator's virtual camera.

## Known limitations

- DummyJSON registration is simulated, so new accounts cannot sign in.
- Country data, photos and famous places need network access on first use.
- Gallery selection has not been exercised on the emulator; camera capture was verified in an earlier milestone.
- In development builds the first country-list load is slow on low-memory emulators; release builds skip Redux's development checks.
- The APK workflow produces debug-signed builds only; there is no production signing configuration.
- iOS builds have not been run in CI (Linux runners); the iOS project is kept as generated.
