import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '@theme/colors';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);










export default function Button({
  label,
  onPress,
  variant = 'primary',
  style,
  accessibilityLabel,
  disabled = false
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={() => {
        if (disabled) return;
        onPress();
      }}
      onPressIn={() => {
        if (disabled) return;
        scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        if (disabled) return;
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
      style={[
      styles.base,
      variant === 'primary' ? styles.primary : styles.secondary,
      disabled && styles.disabled,
      animatedStyle,
      style]
      }>
      
      <Text style={[styles.label, variant === 'primary' ? styles.primaryLabel : styles.secondaryLabel]}>
        {label}
      </Text>
    </AnimatedPressable>);

}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primary: {
    backgroundColor: colors.primary
  },
  secondary: {
    backgroundColor: colors.primaryLight,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong
  },
  label: {
    fontSize: 15,
    fontWeight: '700'
  },
  primaryLabel: {
    color: colors.textInverse
  },
  secondaryLabel: {
    color: colors.primaryDark
  },
  disabled: {
    opacity: 0.5
  }
});