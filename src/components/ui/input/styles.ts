import { StyleSheet } from 'react-native';

import { type ThemeColors } from '@/constants/theme';
import { tokens } from '@/theme/tokens';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: tokens.spacing.xs + 2,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    label: {
      fontFamily: tokens.fonts.medium,
      fontSize: 13,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      backgroundColor: colors.backgroundElement,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: tokens.radii.sm,
      paddingHorizontal: tokens.spacing.md + 2,
      gap: tokens.spacing.sm,
    },
    inputContainerFocused: {
      borderColor: colors.accent,
    },
    inputContainerError: {
      borderColor: colors.danger,
    },
    inputContainerDisabled: {
      opacity: 0.5,
    },
    input: {
      flex: 1,
      fontFamily: tokens.fonts.regular,
      fontSize: 15,
      lineHeight: 20,
      color: colors.text,
      paddingVertical: tokens.spacing.md,
    },
    helperText: {
      fontFamily: tokens.fonts.regular,
      fontSize: 12,
      lineHeight: 16,
      color: colors.textSecondary,
    },
    errorText: {
      fontFamily: tokens.fonts.medium,
      fontSize: 12,
      lineHeight: 16,
      color: colors.danger,
    },
  });
