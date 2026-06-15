import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '@store/hooks';
import AppBootSkeleton from '@components/common/AppBootSkeleton';
import MainTabNavigator from '@navigation/MainTabNavigator';
import LoginScreen from '@screens/Auth/LoginScreen';
import RegisterScreen from '@screens/Auth/RegisterScreen';

const RootStack = createNativeStackNavigator();

export default function RootNavigator() {
  const bootStatus = useAppSelector((s) => s.auth.bootStatus);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const isGuestMode = useAppSelector((s) => s.auth.isGuestMode);
  const showMain = isAuthenticated || isGuestMode;

  if (bootStatus !== 'ready') {
    return <AppBootSkeleton />;
  }

  return (
    <RootStack.Navigator
      initialRouteName={showMain ? 'Main' : 'Login'}
      screenOptions={{ headerShown: false }}>
      <RootStack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ animation: 'none' }}
      />
      <RootStack.Screen name="Login" component={LoginScreen} options={{ animation: 'fade' }} />
      <RootStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }}
      />
    </RootStack.Navigator>
  );
}
