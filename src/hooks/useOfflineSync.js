import { useCallback } from 'react';
import { useStore } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { performCloudSync } from '../services/cloudSync';

export function useOfflineSync() {
  const dispatch = useAppDispatch();
  const reduxStore = useStore();
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

  const syncNow = useCallback(async () => {
    return performCloudSync(() => reduxStore.getState(), dispatch);
  }, [dispatch, reduxStore]);

  return { syncNow, isAuthenticated };
}
