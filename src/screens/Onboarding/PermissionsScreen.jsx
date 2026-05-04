import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '@theme/colors';
import { useAppDispatch } from '@store/hooks';
import { completeOnboarding } from '@store/slices/userSlice';

export default function PermissionsScreen() {
  const dispatch = useAppDispatch();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Permissions</Text>
      <Text style={styles.subtitle}>Location + notifications for the live guide experience.</Text>

      <Pressable onPress={() => dispatch(completeOnboarding())} style={styles.button}>
        <Text style={styles.buttonText}>Finish</Text>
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