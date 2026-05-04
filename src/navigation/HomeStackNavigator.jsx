import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';


import HomeScreen from '@screens/Home/HomeScreen';

const TripBuilderScreen = React.lazy(() => import('@screens/TripBuilder/TripBuilderScreen'));
const AIGeneratingScreen = React.lazy(() => import('@screens/TripBuilder/AIGeneratingScreen'));
const ItineraryScreen = React.lazy(() => import('@screens/Itinerary/ItineraryScreen'));
const StopDetailScreen = React.lazy(() => import('@screens/Itinerary/StopDetailScreen'));
const WeatherScreen = React.lazy(() => import('@screens/Weather/WeatherScreen'));
const BudgetScreen = React.lazy(() => import('@screens/Budget/BudgetScreen'));

const Stack = createNativeStackNavigator();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="TripBuilder" component={TripBuilderScreen} />
      <Stack.Screen name="AIGenerating" component={AIGeneratingScreen} />
      <Stack.Screen name="Itinerary" component={ItineraryScreen} />
      <Stack.Screen name="StopDetail" component={StopDetailScreen} />
      <Stack.Screen name="Weather" component={WeatherScreen} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
    </Stack.Navigator>);

}