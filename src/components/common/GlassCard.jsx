import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import useColors from '@theme/useColors';

export default function GlassCard({ children, style, innerStyle, blurAmount = 18, ...rest }) {
  const c = useColors();
  const isDark = c.isDark;

  // Transparent “glass” tint; avoids a full-screen “fog” effect by being scoped to the card only.
  const tintBg = isDark ? 'rgba(10,12,16,0.28)' : 'rgba(255,255,255,0.49)';
  const border = isDark ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.78)';

  return (
    <View
      {...rest}
      style={[
        styles.wrap,
        {
          backgroundColor: tintBg,
          borderColor: border,
          shadowColor: '#000'
        },
        style
      ]}>
      {Platform.OS !== 'android' ? (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType={isDark ? 'dark' : 'light'}
          blurAmount={blurAmount}
          reducedTransparencyFallbackColor={isDark ? 'rgba(18,18,20,0.92)' : 'rgba(255,255,255,0.92)'}
        />
      ) : null}
      <View style={[styles.inner, innerStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    // Keep elevation modest so it doesn’t visually “fog” the whole screen.
    // elevation: 2,
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 }
  },
  inner: {
    padding: 14
  }
});

