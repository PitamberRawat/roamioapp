import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';


// Use relative imports so TS + Metro resolve consistently.
const JournalScreen = React.lazy(() => import('../screens/Journal/JournalScreen'));
const JournalEntryScreen = React.lazy(() => import('../screens/Journal/JournalEntryScreen'));

const Stack = createNativeStackNavigator();

export default function JournalStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Journal" component={JournalScreen} />
      <Stack.Screen name="JournalEntry" component={JournalEntryScreen} />
    </Stack.Navigator>);

}