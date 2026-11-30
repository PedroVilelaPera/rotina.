import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      backgroundColor: colors.backgroundElement,
      borderRadius: 12,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 20,
    },
    option: {
      flex: 1,
      paddingVertical: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
    },
    optionSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    optionPressed: {
      opacity: 0.8,
    },
    optionDisabled: {
      opacity: 0.6,
    },
    optionText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    optionTextSelected: {
      color: colors.accent,
      fontWeight: '700',
    },
  });
