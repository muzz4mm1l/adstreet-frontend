import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, darkTheme, lightTheme } from './colors';
import { useThemePreference } from './themePreference';

/** Theme from the user's choice (Light / Dark / System); System follows the phone setting. */
export function useAppTheme(): AppTheme {
  const system = useColorScheme();
  const preference = useThemePreference();
  const scheme = preference === 'system' ? system : preference;
  return scheme === 'dark' ? darkTheme : lightTheme;
}

const styleCache = new WeakMap<
  (t: AppTheme) => unknown,
  Partial<Record<'light' | 'dark', unknown>>
>();

/**
 * Builds a StyleSheet from the current theme, cached per factory + scheme so
 * repeated card/row mounts during scrolling never re-run StyleSheet.create().
 *   const createStyles = (t: AppTheme) => StyleSheet.create({ ... });
 *   const styles = useThemedStyles(createStyles);
 */
export function useThemedStyles<T>(factory: (t: AppTheme) => T): T {
  const theme = useAppTheme();
  return useMemo(() => {
    let entry = styleCache.get(factory);
    if (!entry) {
      entry = {};
      styleCache.set(factory, entry);
    }
    const cached = entry[theme.scheme] as T | undefined;
    if (cached !== undefined) return cached;
    const created = factory(theme);
    entry[theme.scheme] = created;
    return created;
  }, [factory, theme]);
}
