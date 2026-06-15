import { setSyncStatus } from '@store/slices/authSlice';
import { mergeBudgetFromCloud } from '@store/slices/budgetSlice';
import { mergeJournalFromCloud } from '@store/slices/journalSlice';
import { mergeTripsFromCloud } from '@store/slices/tripSlice';
import { getOrCreateDeviceId } from '@utils/authStorage';
import { pullSync, pushSync } from './roamioApi';

function toSyncItem(entity) {
  const updatedAt = new Date().toISOString();
  return {
    clientId: entity.id,
    updatedAt,
    payload: { ...entity, updatedAt }
  };
}

function mergeCloudItems(localItems, cloudItems, idKey = 'id') {
  const map = new Map(localItems.map((item) => [item[idKey], item]));

  for (const cloud of cloudItems) {
    const clientId = cloud.clientId;
    const cloudUpdated = new Date(cloud.updatedAt).getTime();
    const local = map.get(clientId);
    const localUpdated = local?.updatedAt ? new Date(local.updatedAt).getTime() : 0;

    if (cloud.deletedAt) {
      map.delete(clientId);
      continue;
    }

    if (!local || cloudUpdated >= localUpdated) {
      map.set(clientId, { ...cloud.payload, updatedAt: cloud.updatedAt });
    }
  }

  return Array.from(map.values());
}

export async function performCloudSync(getState, dispatch) {
  const state = getState();
  if (!state.auth.isAuthenticated) {
    throw new Error('Sign in to sync your data');
  }

  const { trips, activeTripId } = state.trips;
  const { entries: journalEntries } = state.journal;
  const { items: budgetItems } = state.budget;
  const lastSyncedAt = state.auth.lastSyncedAt;

  dispatch(setSyncStatus({ status: 'syncing', error: null }));

  try {
    const deviceId = await getOrCreateDeviceId();
    const now = new Date().toISOString();

    await pushSync({
      deviceId,
      trips: trips.map(toSyncItem),
      journalEntries: journalEntries.map(toSyncItem),
      budgetItems: budgetItems.map(toSyncItem)
    });

    const since = lastSyncedAt ? new Date(lastSyncedAt).getTime() : 0;
    const pulled = await pullSync(since);

    const mergedTrips = mergeCloudItems(trips, pulled.trips || []);
    const mergedJournal = mergeCloudItems(journalEntries, pulled.journalEntries || []);
    const mergedBudget = mergeCloudItems(budgetItems, pulled.budgetItems || []);

    dispatch(mergeTripsFromCloud({ trips: mergedTrips, activeTripId }));
    dispatch(mergeJournalFromCloud({ entries: mergedJournal }));
    dispatch(mergeBudgetFromCloud({ items: mergedBudget }));

    const syncedAt = pulled.syncedAt || now;
    dispatch(setSyncStatus({ status: 'idle', lastSyncedAt: syncedAt, error: null }));
    return syncedAt;
  } catch (err) {
    dispatch(setSyncStatus({ status: 'error', error: err.message || 'Sync failed' }));
    throw err;
  }
}
