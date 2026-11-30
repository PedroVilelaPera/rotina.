import {
  colorPalettes,
  type ColorTokens,
  type ResolvedTheme,
} from '../theme/tokens';

export interface ThemeColors {
  text: string;
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  border: string;
  accent: string;
  onAccent: string;
  textSecondary: string;
  danger: string;
}

function mapColorTokens(palette: ColorTokens): ThemeColors {
  return {
    text: palette.text.primary,
    background: palette.bg.root,
    backgroundElement: palette.bg.surface,
    backgroundSelected: palette.bg.elevated,
    border: palette.border.subtle,
    accent: palette.accent.primary,
    onAccent: palette.accent.onPrimary,
    textSecondary: palette.text.secondary,
    danger: palette.semantic.danger,
  };
}

export const ThemePalettes: Record<ResolvedTheme, ThemeColors> = {
  light: mapColorTokens(colorPalettes.light),
  dark: mapColorTokens(colorPalettes.dark),
};

export function getThemeColors(theme: ResolvedTheme): ThemeColors {
  return ThemePalettes[theme];
}

export const Colors = ThemePalettes.dark;

export type ThemeColor = keyof ThemeColors;
