import { useEffect } from 'react';
import { useStore } from 'react-redux';
import { useAppDispatch } from '@store/hooks';
import { restoreSessionThunk, setBootReady } from '@store/slices/authSlice';
import { getAccessToken } from '@utils/authStorage';
import { performCloudSync } from '../../services/cloudSync';

export default function AuthBootstrap() {
  const dispatch = useAppDispatch();
  const reduxStore = useStore();

  useEffect(() => {
    void (async () => {
      try {
        const token = await getAccessToken();
        if (token) {
          const result = await dispatch(restoreSessionThunk());
          if (restoreSessionThunk.fulfilled.match(result)) {
            try {
              await performCloudSync(() => reduxStore.getState(), dispatch);
            } catch {
              // Offline or server unavailable — local data still works.
            }
          }
        }
      } finally {
        dispatch(setBootReady());
      }
    })();
  }, [dispatch, reduxStore]);

  return null;
}
