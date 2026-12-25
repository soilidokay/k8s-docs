import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, THEME_MODES, type ThemeMode } from '../constants/storage';
import { readJsonStorage, writeJsonStorage } from '../utils/storage';

function resolveInitialTheme(): ThemeMode {
  const stored = readJsonStorage<ThemeMode | null>(STORAGE_KEYS.THEME, null);
  if (stored === THEME_MODES.DARK || stored === THEME_MODES.LIGHT) {
    return stored;
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? THEME_MODES.DARK : THEME_MODES.LIGHT;
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(resolveInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === THEME_MODES.DARK) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeJsonStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) =>
      prev === THEME_MODES.DARK ? THEME_MODES.LIGHT : THEME_MODES.DARK,
    );
  }, []);

  return {
    theme,
    isDark: theme === THEME_MODES.DARK,
    toggleTheme,
  };
}
