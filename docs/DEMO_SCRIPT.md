# Passport — 3-minute demo script (234088L)

Target: about 1 minute of app walkthrough, then about 2 minutes on how it is built. Roughly 420 spoken words.

## Part 1 — Walkthrough (0:00–1:00)

| Time | Screen action                                                                                                                              | Say                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | Login screen. Tap **Use demo credentials**, then **Sign in**.                                                                              | "This is Passport, my travel discovery and journal app for IN3210, index 234088L. I sign in with the DummyJSON demo account."                     |
| 0:10 | Explore. Type "jap" in search, tap the **Asia** chip, open the sort menu.                                                                  | "Explore loads every country from REST Countries. I can search, filter by region and sort by name, population or area."                           |
| 0:20 | Open **Japan**. Tap the bookmark icon. Tap share briefly, then dismiss.                                                                    | "Country Details shows the essentials and famous places. I save Japan as a favourite, and I can share it with the native share sheet."            |
| 0:30 | Swipe the app away from Recents, relaunch, open **Favourites**.                                                                            | "I fully close the app and reopen it. The session is restored and Japan is still in my favourites."                                               |
| 0:40 | Open Japan → **Add note**. Type a short note, tap **Take photo** (or gallery), **Save**. Show the entry on Details and on the Journal tab. | "The assignment twist: a personal note and photo for a favourite country. The photo is copied into app-private storage, so it survives restarts." |
| 0:52 | Profile → **Compare Countries** (Japan vs Sri Lanka, tap **Swap**), then **Travel Statistics**.                                            | "I can also compare two countries side by side and see live travel statistics."                                                                   |

## Part 2 — How it is built (1:00–3:00)

| Time | Show                                                                  | Say                                                                                                                                                                                                                                         |
| ---- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1:00 | `package.json`, `src/` tree                                           | "It's React Native 0.86 with an Expo development build, written in TypeScript, and organised by feature under `src/features`."                                                                                                              |
| 1:15 | `src/features/auth/services/authStorage.ts`                           | "Login uses DummyJSON. Validation is React Hook Form with Zod. Tokens go to the iOS Keychain or Android Keystore through react-native-keychain, never AsyncStorage. Redux only holds the profile and session status."                       |
| 1:35 | `src/features/countries/api/countriesApi.ts`, `normalizeCountries.ts` | "Country data comes from REST Countries through RTK Query, which handles caching, refetch on reconnect and loading and error states. Every response is validated with Zod before the UI uses it."                                           |
| 1:55 | `src/app/store.ts`, `favouritesSlice.ts`                              | "Redux Toolkit holds the user's own data: favourites, each with its bucket-list status, and journal entries. They are saved to AsyncStorage under keys scoped to the user id, and the slices reset on logout so accounts never mix."        |
| 2:15 | `src/navigation/RootNavigator.tsx`, `types.ts`                        | "React Navigation has typed routes: a floating four-tab bar and a native stack for details, journal editor, bucket list, compare, statistics and settings."                                                                                 |
| 2:30 | `src/features/journal/services/journalPhotos.ts`                      | "For photos, react-native-image-picker opens the camera or gallery. Permission denial and cancellation are handled, and the picked file is copied with react-native-file-access into the app's document folder and deleted with its entry." |
| 2:45 | `__tests__/`, GitHub Actions run page                                 | "There are 149 Jest tests with mocked native modules and APIs. GitHub Actions runs lint, typecheck, Prettier, the tests and an Android build on every push, and a manual workflow builds an installable APK."                               |
| 2:57 | Back to the app                                                       | "That's Passport. Thank you."                                                                                                                                                                                                               |

## Recording checklist

- Sign out first so the login screen is shown.
- Make sure Japan has no journal entry before recording, so the note and photo are added live.
- Pre-open the code files in the editor in the order above.
- Recording and upload are still to be done by the student.
