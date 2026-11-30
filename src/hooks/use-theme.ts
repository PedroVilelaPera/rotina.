import { type ThemeColors } from '@/constants/theme';
import { type ThemeContextValue, useThemeContext } from '@/contexts/theme-context';

export function useTheme(): ThemeColors {
  return useThemeContext().colors;
}

export function useThemeSettings(): ThemeContextValue {
  return useThemeContext();
}
