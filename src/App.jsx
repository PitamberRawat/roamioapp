import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from '@navigation/rootNavigationRef';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import RootNavigator from '@navigation/RootNavigator';
import { enableScreens } from 'react-native-screens';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '@store/store';
import FeatherIcon from 'react-native-vector-icons/Feather';
import DialogProvider from '@components/common/DialogProvider';
import { ToastProvider } from '@components/common/ToastProvider';
import AppErrorBoundary from '@components/common/AppErrorBoundary';
import AppBootSkeleton from '@components/common/AppBootSkeleton';
import AuthBootstrap from '@components/common/AuthBootstrap';

enableScreens(true);

const linking = {
  prefixes: ['roamio://'],
  config: {
    screens: {
      Main: {
        screens: {
          HomeTab: {
            screens: {
              Home: 'home',
              Itinerary: 'trip/:tripId',
              StopDetail: 'trip/:tripId/stop/:stopId'
            }
          },
          JournalTab: {
            screens: {
              Journal: 'journal',
              JournalEntry: 'journal/:entryId'
            }
          },
          SettingsTab: 'settings',
          MapTab: 'map',
          CameraTab: 'camera'
        }
      }
    }
  }
};

export default function App() {
  React.useEffect(() => {
    // Ensures icon font is loaded (especially on Android debug builds).
    FeatherIcon.loadFont?.();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate persistor={persistor} loading={<AppBootSkeleton />}>
            <BottomSheetModalProvider>
              <DialogProvider>
                <ToastProvider>
                  <NavigationContainer ref={navigationRef} linking={linking}>
                    <AppErrorBoundary>
                      <AuthBootstrap />
                      <RootNavigator />
                    </AppErrorBoundary>
                  </NavigationContainer>
                </ToastProvider>
              </DialogProvider>
            </BottomSheetModalProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>);

}