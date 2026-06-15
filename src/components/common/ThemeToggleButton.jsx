import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import useColors from '@theme/useColors';
import { useAppDispatch } from '@store/hooks';
import { updatePreferences } from '@store/slices/userSlice';

export default function ThemeToggleButton({ style }) {
  const c = useColors();
  const dispatch = useAppDispatch();

  const toggle = useCallback(() => {
    const next = c.isDark ? 'light' : 'dark';
    dispatch(updatePreferences({ themeMode: next }));
  }, [c.isDark, dispatch]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={c.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={toggle}
      hitSlop={10}
      style={[styles.btn, { backgroundColor: c.surface, borderColor: c.border }, style]}>
      <Icon name={c.isDark ? 'sun' : 'moon'} size={18} color={c.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
