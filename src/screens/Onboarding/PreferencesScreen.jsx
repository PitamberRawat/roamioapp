import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';


import { colors } from '@theme/colors';



export default function PreferencesScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your preferences</Text>
      <Text style={styles.subtitle}>We’ll use this to personalize your trips.</Text>

      <Pressable onPress={() => navigation.navigate('Permissions')} style={styles.button}>
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </View>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginBottom: 20 },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    alignSelf: 'flex-start'
  },
  buttonText: { color: colors.textInverse, fontSize: 16, fontWeight: '700' }
});