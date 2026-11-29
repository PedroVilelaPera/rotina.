import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      marginBottom: 20,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 8,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    requiredStar: {
      color: colors.accent,
    },
    clearText: {
      fontSize: 12,
      color: colors.accent,
      fontWeight: '500',
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: 48,
    },
    inputContainerError: {
      borderColor: colors.danger,
    },
    clockIcon: {
      marginRight: 8,
    },
    input: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      paddingVertical: 0,
    },
    formatHint: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    errorText: {
      fontSize: 12,
      color: colors.danger,
      marginTop: 6,
      fontWeight: '500',
    },
    presetsRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 8,
      flexWrap: 'wrap',
    },
    presetChip: {
      paddingVertical: 5,
      paddingHorizontal: 10,
      backgroundColor: colors.backgroundElement,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    presetChipSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    presetChipPressed: {
      opacity: 0.8,
    },
    presetChipText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    presetChipTextSelected: {
      color: colors.accent,
      fontWeight: '700',
    },
  });
