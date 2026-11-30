import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      marginBottom: 20,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    pillsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    pill: {
      flex: 1,
      paddingVertical: 10,
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pillSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    pillPressed: {
      opacity: 0.8,
    },
    pillText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    pillTextSelected: {
      color: colors.accent,
    },
  });
