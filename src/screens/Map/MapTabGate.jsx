import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, UIManager, View } from 'react-native';
import Screen from '@components/layout/Screen';
import Card from '@components/common/Card';
import Button from '@components/common/Button';
import Skeleton, { SkeletonRow } from '@components/common/Skeleton';
import { colors } from '@theme/colors';
import useColors from '@theme/useColors';



export default function MapTabGate() {
  const c = useColors();
  const [state, setState] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // Preflight native VIEW manager presence BEFORE importing MapScreen.
        // MapLibre is primarily a native view (MLRNMapView), not a classic NativeModule.
        const hasMapLibreView =
        !!UIManager.getViewManagerConfig?.('MLRNMapView') ||
        !!UIManager.getViewManagerConfig?.('MLRNAndroidTextureMapView');

        if (!hasMapLibreView) {
          throw new Error(
            "Native MapLibre module not registered. This usually means @maplibre/maplibre-react-native isn't compiled into the app binary yet. Please rebuild the app."
          );
        }

        const mod = await import('./MapScreen');
        const Component = mod?.default;
        if (!Component) throw new Error('MapScreen module did not export a default component.');
        if (alive) setState({ Component });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (alive) setState({ error: msg });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!state) {
    return (
      <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.center}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Maps</Text>
          <Text style={[styles.sub, { color: c.textSecondary }]}>Loading map module…</Text>
          <View style={{ width: '100%', marginTop: 14, gap: 14 }}>
            <Card>
              <Text style={[styles.section, { color: c.textTertiary, marginTop: 0 }]}>Preparing map</Text>
              <View style={{ height: 10 }} />
              <Skeleton height={16} width={120} radius={10} />
              <View style={{ height: 12 }} />
              <Skeleton height={180} width="100%" radius={16} />
              <View style={{ height: 12 }} />
              <SkeletonRow lines={3} />
            </Card>
            <View style={{ flex: 1 }} />
          </View>
        </View>
      </Screen>);

  }

  if ('Component' in state) {
    const C = state.Component;
    return <C />;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Maps</Text>
        <Card>
          <Text style={[styles.cardTitle, { color: c.textPrimary }]}>Map module not available yet</Text>
          <Text style={[styles.body, { color: c.textSecondary }]}>
            Your app binary doesn’t currently include the native Maps module, so the Map tab can’t load.
            {'\n\n'}
            On {Platform.OS === 'android' ? 'Android' : 'iOS'}, after installing `@maplibre/maplibre-react-native`, you must do a full rebuild.
          </Text>

          <Text style={[styles.section, { color: c.textTertiary }]}>Fix steps</Text>
          <Text style={[styles.mono, { color: c.textPrimary }]}>
            Android:{'\n'}
            - Stop Metro{'\n'}
            - Rebuild the app (clean build recommended){'\n\n'}
            iOS:{'\n'}
            - `cd ios && pod install`{'\n'}
            - Rebuild
          </Text>

          <Text style={[styles.section, { color: c.textTertiary }]}>If you rebuilt and it still fails</Text>
          <Text style={[styles.body, { color: c.textSecondary }]}>
            Roamio is running with React Native New Architecture by default. If MapLibre still isn’t registering, try toggling
            New Architecture for Android and rebuild once:
          </Text>
          <Text style={[styles.mono, { color: c.textPrimary }]}>
            android/gradle.properties:{'\n'}
            newArchEnabled=true/false{'\n\n'}
            Then rebuild the Android app.
          </Text>

          <Text style={[styles.section, { color: c.textTertiary }]}>Debug</Text>
          <Text style={[styles.mono, { color: c.textPrimary }]}>{state.error}</Text>

          <View style={{ marginTop: 12 }}>
            <Button label="OK" variant="secondary" onPress={() => {}} />
          </View>
        </Card>
      </ScrollView>
    </Screen>);

}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 18,
    gap: 8
  },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 120,
    backgroundColor: colors.background,
    gap: 12
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary
  },
  sub: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary
  },
  body: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    lineHeight: 18
  },
  section: {
    marginTop: 12,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textTertiary
  },
  mono: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18
  }
});