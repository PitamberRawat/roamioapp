import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useColors from '@theme/useColors';








export default function Screen({
  children,
  style,
  contentStyle,
  safeAreaEdges = ['top', 'left', 'right']
}) {
  const colors = useColors();
  return (
    <SafeAreaView edges={safeAreaEdges} style={[styles.safe, { backgroundColor: colors.background }, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  safe: {
    flex: 1
  },
  content: {
    flex: 1
  }
});