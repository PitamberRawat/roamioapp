import { useColorScheme } from 'react-native';
import { colors as base } from './colors';
import { useAppSelector } from '@store/hooks';

/**
 * Returns the app palette for the current OS color scheme.
 * Keep it tiny: just swap the "surface/background/text/border" family + a few derived tints.
 */
export default function useColors() {
  const systemScheme = useColorScheme();
  const themeMode = useAppSelector((s) => s.user?.themeMode ?? 'system');
  const scheme = themeMode === 'system' ? systemScheme : themeMode;
  const isDark = scheme === 'dark';

  if (!isDark) {
    return {
      ...base,
      scheme: scheme ?? 'light',
      isDark: false
    };
  }

  const d = base.dark;

  return {
    ...base,
    scheme: scheme ?? 'dark',
    isDark: true,
    background: d.background,
    surface: d.surface,
    surfaceElevated: d.surfaceElevated,
    border: d.border,
    borderStrong: d.borderStrong,
    textPrimary: d.textPrimary,
    textSecondary: d.textSecondary,
    textTertiary: d.textTertiary,

    // Derived “light” fills that should still work on dark surfaces.
    primaryLight: 'rgba(26,107,255,0.18)',
    successLight: 'rgba(0,182,122,0.18)',
    warningLight: 'rgba(245,158,11,0.18)',
    dangerLight: 'rgba(239,68,68,0.18)'
  };
}

