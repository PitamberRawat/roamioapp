import { performCloudSync } from '../services/cloudSync';

const SYNC_DEBOUNCE_MS = 1500;

const SYNC_TRIGGER_ACTIONS = new Set([
  'trips/addTrip',
  'trips/updateTrip',
  'trips/deleteTrip',
  'trips/setStopVisited',
  'trips/markStopVisited',
  'trips/reorderStops',
  'trips/reorderDays',
  'trips/updateStopNote',
  'journal/upsertEntry',
  'journal/updateEntry',
  'journal/deleteEntry',
  'journal/clearTripEntries',
  'budget/addItem',
  'budget/updateItem',
  'budget/deleteItem',
  'budget/clearTripItems'
]);

const SKIP_SYNC_ACTIONS = new Set([
  'trips/mergeTripsFromCloud',
  'journal/mergeJournalFromCloud',
  'budget/mergeBudgetFromCloud',
  'persist/REHYDRATE',
  'persist/PERSIST'
]);

export function createCloudSyncMiddleware() {
  let debounceTimer = null;

  return (store) => (next) => (action) => {
    const result = next(action);

    if (SKIP_SYNC_ACTIONS.has(action.type) || !SYNC_TRIGGER_ACTIONS.has(action.type)) {
      return result;
    }

    const { isAuthenticated } = store.getState().auth;
    if (!isAuthenticated) return result;

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      void performCloudSync(() => store.getState(), store.dispatch).catch(() => {});
    }, SYNC_DEBOUNCE_MS);

    return result;
  };
}
