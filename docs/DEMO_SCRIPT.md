# Passport — Demo video script (2:30)

IN3210 Mobile Applications Development, Assignment 2 · Index 234088L

| Part                   | Time      | Content                                                                                                             |
| ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------- |
| 1. App flow (emulator) | 0:00–1:30 | Create account → login → list → details → add favourite → restart → favourites still there → twist (note and photo) |
| 2. Code walkthrough    | 1:30–2:30 | Technologies, where each is used, how the twist works                                                               |

About 300 spoken words in total, which fits 2:30 at a normal pace.

> **Note:** DummyJSON only simulates registration, so a newly created account cannot sign in. The flow shows registration, lets the app explain this, then signs in with the DummyJSON demo user. Say this out loud; it shows you understand the API.

## Before recording (not filmed)

1. **Install the standalone APK instead of the development build.** It starts fast, restarts cleanly and has no development tools button.
   - Download the latest artifact from _Actions → Android APK_ on GitHub and unzip it.
   - Run `adb uninstall com.passport`, then `adb install <path-to>.apk`. Uninstalling clears old data, so the video starts fresh.
2. Set the theme to **Light** and close Metro so the computer stays responsive.
3. Open these files as VS Code tabs, in this order:
   `src/features/auth/validation/authSchemas.ts`, `src/features/auth/services/authStorage.ts`, `src/features/countries/api/countriesApi.ts`, `src/navigation/RootNavigator.tsx`, `src/features/favourites/store/favouritesSlice.ts`, `src/features/journal/services/journalPhotos.ts`, `src/features/journal/screens/JournalEditorScreen.tsx`.
4. Have a browser tab open on a green GitHub Actions run.

## Part 1 — App flow on the emulator (0:00–1:30)

| Time | On screen                                                                                                                          | Say                                                                                                                                       |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | App opens on **Welcome back**. Tap **Create a demo account**.                                                                      | "This is Passport, a travel discovery app for IN3210, index 234088L. I'll start by creating an account."                                  |
| 0:07 | Tap **Create account** with the form empty; red validation errors appear.                                                          | "All fields are validated with React Hook Form and Zod, so invalid input gets clear error messages."                                      |
| 0:14 | Fill **Full name**, **Username**, **Email**, **Password**, **Confirm password** → **Create account**. Login returns with a notice. | "Registration calls DummyJSON's add-user endpoint. DummyJSON only simulates this, so the app explains that and sends me back to sign in." |
| 0:24 | Tap **Use demo credentials** → **Sign in**. Explore shows "Good afternoon, Emily".                                                 | "I sign in with the DummyJSON demo user. The token is stored securely, and her name appears in the header."                               |
| 0:32 | Scroll the list, type `jap` in search, tap the **Asia** chip.                                                                      | "Explore lists every country from the REST Countries API as cards, with search, region filters and sorting."                              |
| 0:40 | Tap **Japan**.                                                                                                                     | "Details receives only the country code and loads its own data."                                                                          |
| 0:45 | Tap the **heart** in the header; a toast confirms.                                                                                 | "I add Japan to my favourites."                                                                                                           |
| 0:50 | Open Recents, swipe Passport away, reopen it from the app drawer.                                                                  | "Now I fully close the app and open it again."                                                                                            |
| 0:58 | Session restored. Tap **Favourites**; Japan is there.                                                                              | "I'm still signed in, and Japan is still in my favourites, because they are saved to AsyncStorage."                                       |
| 1:04 | Open Japan → **Personal journal** → **Add Journal**. Type "Cherry blossoms in Kyoto in spring".                                    | "My twist is personal notes and photos. I can attach a note to any favourite..."                                                          |
| 1:12 | **Take Photo** (tap **Allow** if asked) → take the picture → **Save Journal**.                                                     | "...and a photo from the camera or gallery. The app asks for permission and handles it if I say no."                                      |
| 1:20 | Show the note and photo on Details, then tap the **Journal** tab.                                                                  | "The note and photo appear on the details screen and in my journal. They can be edited or removed, and they survive restarts."            |
| 1:28 | Pause, then switch to VS Code.                                                                                                     | —                                                                                                                                         |

## Part 2 — Code walkthrough (1:30–2:30)

| Time | Show                                               | Say                                                                                                                                                                                                                                                           |
| ---- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1:30 | `authSchemas.ts`, then `authStorage.ts`            | "It's React Native with TypeScript, organised by feature. Login and register use Zod schemas. Tokens go into the Android Keystore or iOS Keychain through react-native-keychain, never AsyncStorage, and logout clears them."                                 |
| 1:42 | `countriesApi.ts`                                  | "For state I chose Redux Toolkit with RTK Query. RTK Query fetches REST Countries and handles caching and loading and error states, so I didn't need hand-written thunks."                                                                                    |
| 1:52 | `RootNavigator.tsx`                                | "React Navigation has a separate auth stack, bottom tabs and a details stack. Route params are typed, so details only accepts a country code."                                                                                                                |
| 2:00 | `favouritesSlice.ts`                               | "Favourites live in a Redux slice and are saved to AsyncStorage under a key for each user, so accounts never mix."                                                                                                                                            |
| 2:08 | `journalPhotos.ts`, then `JournalEditorScreen.tsx` | "For the twist, react-native-image-picker opens the camera or gallery. Because the picker's file is temporary, I copy it into the app's private storage and save only its path with the note. Denied permissions and cancelled pickers show a clear message." |
| 2:20 | GitHub Actions tab                                 | "There are 149 Jest tests, and GitHub Actions runs lint, type checks, tests and an Android build on every push. Thanks for watching."                                                                                                                         |
| 2:30 | End                                                | —                                                                                                                                                                                                                                                             |

## Recording tips

- If you run long, drop the search and filter line at 0:32.
- If reopening the app takes a few seconds, cut the wait in editing, but keep the moment the favourite reappears.
- Use **Take Photo**: camera capture has been checked on this emulator, gallery selection has not.
- Record Part 1 and Part 2 separately, then join them.
- Keep the final video at or under 3 minutes, as the brief requires.
