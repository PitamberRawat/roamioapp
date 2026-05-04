import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import useColors from '@theme/useColors';

function usePulse() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 700, useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return v;
}

export default function Skeleton({ width, height, radius = 12, style }) {
  const colors = useColors();
  const pulse = usePulse();
  const opacity = useMemo(() => pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }), [pulse]);
  return (
    <Animated.View
      style={[
        styles.base,
        { backgroundColor: colors.borderStrong },
        { width, height, borderRadius: radius, opacity },
        style
      ]}
    />
  );
}

export function SkeletonRow({ lines = 3, lineHeight = 12, gap = 10 }) {
  return (
    <View style={{ gap }}>
      {new Array(lines).fill(0).map((_, i) => (
        <Skeleton
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          height={lineHeight}
          width={i === lines - 1 ? '60%' : '100%'}
          radius={10}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(0,0,0,0.08)'
  }
});

