import React from 'react';
import { StyleSheet, View } from 'react-native';
import useColors from '@theme/useColors';
import { radius } from '@theme/spacing';
import { shadows } from '@theme/shadows';






export default function Card({ children, style }) {
  const colors = useColors();
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    ...shadows.md
  }
});