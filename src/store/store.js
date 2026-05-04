import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import { sqlitePersistStorage } from '@store/sqlitePersistStorage';
import userReducer from '@store/slices/userSlice';
import tripReducer from '@store/slices/tripSlice';
import budgetReducer from '@store/slices/budgetSlice';
import currencyReducer from '@store/slices/currencySlice';
import journalReducer from '@store/slices/journalSlice';
import { api, apiMiddleware } from '@store/api/apiSlice';

const rootReducer = combineReducers({
  user: userReducer,
  trips: tripReducer,
  budget: budgetReducer,
  currency: currencyReducer,
  journal: journalReducer,
  [api.reducerPath]: api.reducer
});

const persistConfig = {
  key: 'roamio',
  storage: sqlitePersistStorage,
  whitelist: ['user', 'trips', 'budget', 'currency', 'journal'],
  version: 1
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
  getDefaultMiddleware({
    serializableCheck: {
      ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
    }
  }).concat(apiMiddleware)
});

export const persistor = persistStore(store);