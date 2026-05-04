import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors } from '@theme/colors';
import { useAppDispatch } from '@store/hooks';
import { completeOnboarding } from '@store/slices/userSlice';



export default function WelcomeScreen({ navigation }) {
  const dispatch = useAppDispatch();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Roamio</Text>
      <Text style={styles.subtitle}>Your AI travel planner and live guide.</Text>

      <Animated.View style={[styles.buttonWrap, animatedStyle]}>
        <Pressable
          onPressIn={() => {
            scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
          }}
          onPressOut={() => {
            scale.value = withSpring(1, { damping: 15, stiffness: 300 });
          }}
          onPress={() => navigation.navigate('Preferences')}
          style={styles.button}>
          
          <Text style={styles.buttonText}>Get started</Text>
        </Pressable>
      </Animated.View>

      <Pressable onPress={() => dispatch(completeOnboarding())} style={styles.skip}>
        <Text style={styles.skipText}>Skip (dev)</Text>
      </Pressable>
    </View>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { fontSize: 40, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 28 },
  buttonWrap: { alignSelf: 'flex-start' },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14
  },
  buttonText: { color: colors.textInverse, fontSize: 16, fontWeight: '700' },
  skip: { marginTop: 24, alignSelf: 'flex-start' },
  skipText: { color: colors.textTertiary }
});