import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { BlurView } from '@react-native-community/blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Feather';
import { colors } from '@theme/colors';
import { radius } from '@theme/spacing';
import { shadows } from '@theme/shadows';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const DOT_SIZE = 6;
const PILL_PAD_X = 10;

export default function CustomTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const containerWidth = useSharedValue(0);
  const activeIndex = useSharedValue(state.index);

  activeIndex.value = state.index;

  const routes = state.routes;
  const tabCount = routes.length;

  const indicatorStyle = useAnimatedStyle(() => {
    const slotW = (containerWidth.value - PILL_PAD_X * 2) / tabCount;
    const x = PILL_PAD_X + slotW * activeIndex.value + slotW / 2 - DOT_SIZE / 2;
    return {
      transform: [{ translateX: withSpring(x, { damping: 20, stiffness: 200 }) }]
    };
  });

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View
          style={styles.pillOuter}
          onLayout={(e) => {
            containerWidth.value = e.nativeEvent.layout.width;
          }}>
          
          {Platform.OS === 'ios' ?
          <BlurView blurType="regular" blurAmount={18} style={styles.blurFill} /> :

          <View style={[StyleSheet.absoluteFill, styles.androidFallback]} />
          }

          <Animated.View style={[styles.indicatorDot, indicatorStyle]} />

          {routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

            const label =
            options.tabBarLabel !== undefined ?
            options.tabBarLabel :
            options.title !== undefined ?
            options.title :
            route.name;

            const isCamera = route.name === 'CameraTab';

            const iconName =
            route.name === 'HomeTab' ?
            'home' :
            route.name === 'MapTab' ?
            'map' :
            route.name === 'CameraTab' ?
            'camera' :
            route.name === 'JournalTab' ?
            'book-open' :
            'settings';

            return (
              <TabItem
                key={route.key}
                isFocused={isFocused}
                label={typeof label === 'string' ? label.replace('Tab', '') : String(label)}
                iconName={iconName}
                isCamera={isCamera}
                onPress={onPress}
                onLongPress={onLongPress} />);


          })}
        </View>
      </View>
    </View>);

}

function TabItem({
  isFocused,
  label,
  iconName,
  isCamera,
  onPress,
  onLongPress







}) {
  const scale = useSharedValue(1);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(scale.value, { damping: 15, stiffness: 300 }) }]
  }));

  // Keep equal slot widths so the indicator centers correctly.
  if (isCamera) {
    return (
      <View style={styles.tabItem}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityState={isFocused ? { selected: true } : {}}
          onPress={onPress}
          onLongPress={onLongPress}
          onPressIn={() => {
            scale.value = 0.96;
          }}
          onPressOut={() => {
            scale.value = 1;
          }}
          style={[styles.cameraButton, pressStyle]}>
          
          <Icon name={iconName} size={22} color={colors.textInverse} />
        </AnimatedPressable>
      </View>);

  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        scale.value = 0.97;
      }}
      onPressOut={() => {
        scale.value = 1;
      }}
      style={[styles.tabItem, pressStyle]}>
      
      <View style={styles.iconWrap}>
        <Icon name={iconName} size={20} color={isFocused ? colors.primary : colors.textTertiary} />
      </View>
      <Text style={[styles.label, !isFocused && styles.labelOff]}>{label}</Text>
    </AnimatedPressable>);

}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center'
  },
  pillOuter: {
    width: '92%',
    height: 70,
    borderRadius: radius.xl,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PILL_PAD_X,
    ...shadows.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.65)'
  },
  androidFallback: {
    backgroundColor: 'rgba(255,255,255,0.88)'
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
    gap: 0
  },
  iconWrap: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center'
  },
  label: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '800',
    color: colors.textPrimary,
    height: 16,
    includeFontPadding: false
  },
  labelOff: {
    opacity: 0
  },
  cameraButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10,
    ...shadows.card
  },
  indicatorDot: {
    position: 'absolute',
    bottom: 10,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: colors.accent
  },
  blurFill: {
    ...StyleSheet.absoluteFillObject
  }
});