import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.backgroundElement,
      borderRadius: 12,
      borderColor: colors.border,
      borderWidth: 1,
      padding: 11,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 8,
    },
    displayContainer: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 46,
    },
    timeValue: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      letterSpacing: 0.5,
      textAlign: 'center',
    },
    emptyTimeValue: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.textSecondary,
      fontStyle: 'italic',
      textAlign: 'center',
    },
  });
