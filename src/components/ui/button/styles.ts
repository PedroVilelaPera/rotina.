import { StyleSheet } from 'react-native';

import { type ThemeColors } from '@/constants/theme';
import { tokens } from '@/theme/tokens';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: tokens.spacing.sm,
      borderRadius: tokens.radii.md,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    sizeMd: {
      minHeight: 44,
      paddingHorizontal: tokens.spacing.lg,
      paddingVertical: tokens.spacing.sm + 2,
    },
    sizeLg: {
      minHeight: 52,
      paddingHorizontal: tokens.spacing.xl,
      paddingVertical: tokens.spacing.md + 2,
    },
    fullWidth: {
      width: '100%',
    },
    primary: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    secondary: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.border,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    danger: {
      backgroundColor: colors.backgroundElement,
      borderColor: colors.danger,
    },
    pressed: {
      opacity: 0.85,
    },
    disabled: {
      opacity: 0.5,
    },
    labelBase: {
      fontFamily: tokens.fonts.semiBold,
      fontSize: 15,
      lineHeight: 20,
    },
    labelPrimary: {
      color: colors.onAccent,
    },
    labelSecondary: {
      color: colors.text,
    },
    labelGhost: {
      color: colors.textSecondary,
    },
    labelDanger: {
      color: colors.text,
    },
  });
