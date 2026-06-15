import { useCallback } from 'react';
import { InteractionManager } from 'react-native';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { clearAuthError, enterGuestMode, loginThunk, registerThunk } from '@store/slices/authSlice';
import { useToast } from '@components/common/ToastProvider';
import { navigateToMain } from '@navigation/rootNavigationRef';
import { useOfflineSync } from './useOfflineSync';

export function useAuthActions(navigation) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { syncNow } = useOfflineSync();
  const trips = useAppSelector((s) => s.trips.trips);
  const journalEntries = useAppSelector((s) => s.journal.entries);
  const budgetItems = useAppSelector((s) => s.budget.items);

  const hasLocalData = trips.length > 0 || journalEntries.length > 0 || budgetItems.length > 0;

  const syncGuestDataToAccount = useCallback(async () => {
    try {
      await syncNow();
      if (hasLocalData) {
        toast.show({
          title: 'Backed up',
          message: 'Your guest trips and notes are now saved to your account.',
          tone: 'success'
        });
      }
    } catch {
      if (hasLocalData) {
        toast.show({
          title: 'Saved locally',
          message: 'We will retry syncing your guest data shortly.',
          tone: 'info'
        });
      }
    }
  }, [hasLocalData, syncNow, toast]);

  const onGuest = useCallback(() => {
    dispatch(enterGuestMode());
    navigateToMain();
    InteractionManager.runAfterInteractions(() => {
      toast.show({
        title: 'Guest mode',
        message: 'Your trips are saved on this device. Sign in anytime to back them up.',
        tone: 'info'
      });
    });
  }, [dispatch, toast]);

  const onLogin = useCallback(
    async ({ email, password }) => {
      dispatch(clearAuthError());
      const result = await dispatch(loginThunk({ email: email.trim(), password }));
      if (!loginThunk.fulfilled.match(result)) return false;

      const welcomeMessage = hasLocalData
        ? 'Signing you in and backing up your local trips…'
        : 'Your trips are syncing from the cloud.';
      toast.show({ title: 'Welcome back', message: welcomeMessage, tone: 'success' });
      await syncGuestDataToAccount();

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigateToMain();
      }
      return true;
    },
    [dispatch, hasLocalData, navigation, syncGuestDataToAccount, toast]
  );

  const onRegister = useCallback(
    async ({ email, password, name }) => {
      dispatch(clearAuthError());
      const result = await dispatch(registerThunk({ email: email.trim(), password, name: name.trim() }));
      if (!registerThunk.fulfilled.match(result)) return false;

      toast.show({
        title: 'Account created',
        message: hasLocalData
          ? 'Backing up your guest trips to your new account…'
          : 'Your account is ready.',
        tone: 'success'
      });
      await syncGuestDataToAccount();

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigateToMain();
      }
      return true;
    },
    [dispatch, hasLocalData, navigation, syncGuestDataToAccount, toast]
  );

  return { onGuest, onLogin, onRegister };
}
