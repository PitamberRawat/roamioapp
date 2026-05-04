import React, { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import Icon from 'react-native-vector-icons/Feather';
import { colors } from '@theme/colors';
import { radius } from '@theme/spacing';

const ACTION_WIDTH = 78;

// Keep only one row open at a time (module-level singleton).
let currentlyOpenSwipeRef = null;

export default function SwipeActionsRow({ leftAction, rightAction, children, containerStyle }) {
  const swipeRef = useRef(null);

  const onSwipeWillOpen = useCallback(() => {
    // Close any previously-open row.
    if (currentlyOpenSwipeRef && currentlyOpenSwipeRef !== swipeRef.current) {
      currentlyOpenSwipeRef.close?.();
    }
    currentlyOpenSwipeRef = swipeRef.current;
    ReactNativeHapticFeedback.trigger('impactLight', { enableVibrateFallback: true });
  }, []);

  const onSwipeClose = useCallback(() => {
    if (currentlyOpenSwipeRef === swipeRef.current) {
      currentlyOpenSwipeRef = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (currentlyOpenSwipeRef === swipeRef.current) {
        currentlyOpenSwipeRef = null;
      }
    };
  }, []);

  const renderAction = useCallback(
    (action, side) => {
      const trackStyle = side === 'left' ? styles.leftTrack : styles.rightTrack;
      return (
        <View style={trackStyle}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.accessibilityLabel}
            onPress={() => {
              swipeRef.current?.close();
              action.onPress();
            }}
            style={({ pressed }) => [
            styles.actionBtn,
            { backgroundColor: action.color },
            pressed && { opacity: 0.92 }]
            }>
            
            <Icon name={action.icon} size={22} color="#fff" />
            <Text style={styles.actionLabel}>{action.label}</Text>
          </Pressable>
        </View>);

    },
    []
  );

  return (
    <Swipeable
      ref={swipeRef}
      friction={2}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableWillOpen={onSwipeWillOpen}
      onSwipeableClose={onSwipeClose}
      renderLeftActions={leftAction ? () => renderAction(leftAction, 'left') : undefined}
      renderRightActions={rightAction ? () => renderAction(rightAction, 'right') : undefined}>
      
      <View style={containerStyle}>{children}</View>
    </Swipeable>);

}

export const swipeActionPresets = {
  edit: (onPress) => ({
    label: 'Edit',
    icon: 'edit-2',
    color: colors.success,
    accessibilityLabel: 'Edit',
    onPress
  }),
  delete: (onPress) => ({
    label: 'Delete',
    icon: 'trash-2',
    color: colors.danger,
    accessibilityLabel: 'Delete',
    onPress
  })
};

const styles = StyleSheet.create({
  leftTrack: {
    width: ACTION_WIDTH,
    marginRight: 10,
    alignSelf: 'stretch'
  },
  rightTrack: {
    width: ACTION_WIDTH,
    marginLeft: 10,
    alignSelf: 'stretch'
  },
  actionBtn: {
    flex: 1,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 4
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.3
  }
});