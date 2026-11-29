import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { getThemeColors, type ThemeColors } from '@/constants/theme';
import {
  colorPalettes,
  type ColorTokens,
  type ResolvedTheme,
  type ThemeMode,
} from '@/theme/tokens';

const THEME_STORAGE_KEY = '@rotina/theme-mode';

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  colors: ThemeColors;
  colorTokens: ColorTokens;
  setThemeMode: (mode: ThemeMode) => void;
}

const defaultResolvedTheme: ResolvedTheme = 'dark';

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: 'system',
  resolvedTheme: defaultResolvedTheme,
  isDark: true,
  colors: getThemeColors(defaultResolvedTheme),
  colorTokens: colorPalettes[defaultResolvedTheme],
  setThemeMode: () => {},
});

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    let active = true;

    const loadSavedTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (active && isThemeMode(stored)) {
          setThemeModeState(stored);
        }
      } catch {
        // Mantém o padrão 'system' em caso de falha na leitura local.
      }
    };

    void loadSavedTheme();
    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setThemeModeState(nextMode);
    void AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(() => {
      // Ignora erro silencioso de persistência para não bloquear a UI.
    });
  }, []);

  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'light' ? 'light' : 'dark';
    }
    return themeMode;
  }, [themeMode, systemColorScheme]);

  const colors = useMemo(() => getThemeColors(resolvedTheme), [resolvedTheme]);
  const colorTokens = colorPalettes[resolvedTheme];

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeMode,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      colors,
      colorTokens,
      setThemeMode,
    }),
    [themeMode, resolvedTheme, colors, colorTokens, setThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  return useContext(ThemeContext);
}
