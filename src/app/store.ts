import {
  configureStore,
  type ThunkAction,
  type UnknownAction,
} from '@reduxjs/toolkit';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { sessionReducer } from '../features/auth/session';
import { favouritesReducer } from '../features/favourites/store/favouritesSlice';
import { journalReducer } from '../features/journal/store/journalSlice';
import { api } from '../services/api';

export function createAppStore() {
  return configureStore({
    // RTK Query mutation actions carry transient request arguments.
    devTools: false,
    reducer: {
      session: sessionReducer,
      favourites: favouritesReducer,
      journal: journalReducer,
      [api.reducerPath]: api.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        // Development-only checks walk the whole state after every action.
        // The RTK Query cache holds the full country catalogue (plain JSON
        // owned by RTK Query), so scanning it made dev builds stall on
        // low-memory emulators. Our own slices are still checked.
        immutableCheck: { ignoredPaths: [api.reducerPath] },
        serializableCheck: { ignoredPaths: [api.reducerPath] },
      }).concat(api.middleware),
  });
}

export const store = createAppStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<Result> = ThunkAction<
  Result,
  RootState,
  unknown,
  UnknownAction
>;
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppStore = useStore.withTypes<typeof store>();
