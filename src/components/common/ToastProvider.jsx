import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors as baseColors } from '@theme/colors';
import useColors from '@theme/useColors';

const ToastContext = createContext(null);

function toneStyles(tone) {
  // Use an opaque surface so underlying text never bleeds through (Android z-order + transparency can be tricky).
  if (tone === 'success') return { border: baseColors.success };
  if (tone === 'danger') return { border: baseColors.danger };
  return { border: baseColors.primary };
}

export function ToastProvider({ children }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null); // { title, message, tone }
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-8)).current;
  const timerRef = useRef(null);

  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -8, duration: 160, useNativeDriver: true })
    ]).start(() => {
      setToast(null);
    });
  }, [opacity, translateY]);

  const show = useCallback(
    (params) => {
      const next = {
        title: params?.title ?? '',
        message: params?.message ?? '',
        tone: params?.tone ?? 'info',
        durationMs: params?.durationMs ?? 2600
      };

      setToast(next);
      opacity.setValue(0);
      translateY.setValue(-8);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 180, useNativeDriver: true })
      ]).start();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        hide();
      }, next.durationMs);
    },
    [hide, opacity, translateY]
  );

  const api = useMemo(() => ({ show, hide }), [hide, show]);
  const tone = toneStyles(toast?.tone);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ?
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.wrap,
            { top: Math.max(insets.top + 10, 10), opacity, transform: [{ translateY }] }
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss toast"
            onPress={hide}
            style={[styles.toast, { borderColor: tone.border, backgroundColor: colors.surface }]}>
            {toast.title ? <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>{toast.title}</Text> : null}
            {toast.message ? <Text style={[styles.message, { color: colors.textPrimary }]} numberOfLines={3}>{toast.message}</Text> : null}
          </Pressable>
        </Animated.View> :
        null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 9999,
    elevation: 9999
  },
  toast: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 }
  },
  title: {
    fontSize: 13,
    fontWeight: '900'
  },
  message: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: baseColors.textSecondary,
    lineHeight: 16
  }
});

