export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export interface ColorTokens {
  bg: {
    root: string;
    surface: string;
    elevated: string;
  };
  border: {
    subtle: string;
  };
  accent: {
    primary: string;
    onPrimary: string;
  };
  text: {
    primary: string;
    secondary: string;
  };
  semantic: {
    danger: string;
  };
}

export const darkColors: ColorTokens = {
  bg: {
    root: '#151312',
    surface: '#1D1B1A',
    elevated: '#262423',
  },
  border: {
    subtle: '#2D2927',
  },
  accent: {
    primary: '#E07A5F',
    onPrimary: '#151312',
  },
  text: {
    primary: '#F5F2F0',
    secondary: '#A8A29E',
  },
  semantic: {
    danger: '#C85A53',
  },
};

export const lightColors: ColorTokens = {
  bg: {
    root: '#F6F3EE',
    surface: '#FCFBF9',
    elevated: '#EDE8E1',
  },
  border: {
    subtle: '#DFD9D0',
  },
  accent: {
    primary: '#E07A5F',
    onPrimary: '#1C1917',
  },
  text: {
    primary: '#1C1917',
    secondary: '#6B645E',
  },
  semantic: {
    danger: '#C84B44',
  },
};

export const colorPalettes: Record<ResolvedTheme, ColorTokens> = {
  light: lightColors,
  dark: darkColors,
};

export const tokens = {
  colors: darkColors,
  fonts: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    full: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
} as const;

export type DesignTokens = typeof tokens;
export type FontTokens = typeof tokens.fonts;
export type RadiiTokens = typeof tokens.radii;
export type SpacingTokens = typeof tokens.spacing;
