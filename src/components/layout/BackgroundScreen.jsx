import React from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useColors from '@theme/useColors';

/**
 * Full-screen cinematic background wrapper.
 * - Uses ImageBackground (cover)
 * - Adds a subtle dark overlay for readability
 * - Provides a safe content layer for UI
 */
export default function BackgroundScreen({
  source,
  children,
  safeAreaEdges = ['top', 'left', 'right', 'bottom'],
  overlayOpacityLight = 0.22,
  overlayOpacityDark = 0.38,
  contentStyle
}) {
  const c = useColors();
  const overlayOpacity = c.isDark ? overlayOpacityDark : overlayOpacityLight;

  return (
    <SafeAreaView edges={safeAreaEdges} style={[styles.safe, { backgroundColor: c.background }]}>
      <ImageBackground source={source} resizeMode="cover" style={styles.bg}>
        <View style={[styles.overlay, { backgroundColor: `rgba(0,0,0,${overlayOpacity})` }]} />
        <View style={[styles.content, contentStyle]}>{children}</View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1
  },
  bg: {
    flex: 1
  },
  overlay: {
    ...StyleSheet.absoluteFillObject
  },
  content: {
    flex: 1
  }
});

