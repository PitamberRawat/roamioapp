import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore, createTransform } from 'redux-persist';
import { sqlitePersistStorage } from '@store/sqlitePersistStorage';
import userReducer from '@store/slices/userSlice';
import tripReducer from '@store/slices/tripSlice';
import budgetReducer from '@store/slices/budgetSlice';
import currencyReducer from '@store/slices/currencySlice';
import journalReducer from '@store/slices/journalSlice';
import authReducer from '@store/slices/authSlice';
import { api, apiMiddleware } from '@store/api/apiSlice';
import { createCloudSyncMiddleware } from '@store/syncMiddleware';

const rootReducer = combineReducers({
  user: userReducer,
  trips: tripReducer,
  budget: budgetReducer,
  currency: currencyReducer,
  journal: journalReducer,
  auth: authReducer,
  [api.reducerPath]: api.reducer
});

const persistConfig = {
  key: 'roamio',
  storage: sqlitePersistStorage,
  whitelist: ['user', 'trips', 'budget', 'currency', 'journal', 'auth'],
  version: 1,
  transforms: [
    createTransform(
      (state) => state,
      (state) => ({ ...state, bootStatus: 'loading', status: 'idle', error: null }),
      { whitelist: ['auth'] }
    )
  ]
};

const persistedReducer = persistReducer(persistConfig, rootReducer);
const cloudSyncMiddleware = createCloudSyncMiddleware();

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    })
      .concat(apiMiddleware)
      .concat(cloudSyncMiddleware)
});

export const persistor = persistStore(store);
