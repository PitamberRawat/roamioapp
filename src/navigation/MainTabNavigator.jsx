import React, { Suspense } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View } from 'react-native';

import CustomTabBar from '@navigation/CustomTabBar';
import { colors } from '@theme/colors';

import HomeStackNavigator from '@navigation/HomeStackNavigator';
import JournalStackNavigator from '@navigation/JournalStackNavigator';

const MapScreen = React.lazy(() => import('@screens/Map/MapTabGate'));
const CameraGuideScreen = React.lazy(() => import('@screens/Camera/CameraGuideScreen'));
const SettingsScreen = React.lazy(() => import('@screens/Settings/SettingsScreen'));

const Tab = createBottomTabNavigator();

function Placeholder() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.primary} />
    </View>);

}

export default function MainTabNavigator() {
  return (
    <Suspense fallback={<Placeholder />}>
      <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
        <Tab.Screen name="HomeTab" component={HomeStackNavigator} />
        <Tab.Screen name="MapTab" component={MapScreen} />
        <Tab.Screen name="CameraTab" component={CameraGuideScreen} />
        <Tab.Screen name="JournalTab" component={JournalStackNavigator} />
        <Tab.Screen name="SettingsTab" component={SettingsScreen} />
      </Tab.Navigator>
    </Suspense>);

}