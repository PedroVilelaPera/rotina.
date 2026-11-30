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
    kindSelector: {
      flexDirection: 'row',
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      padding: 3,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    kindOption: {
      flex: 1,
      paddingVertical: 9,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 7,
    },
    kindOptionSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    kindOptionPressed: {
      opacity: 0.8,
    },
    kindText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    kindTextSelected: {
      color: colors.text,
    },
    weeklyContainer: {
      marginTop: 4,
    },
    daysRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 6,
    },
    dayChip: {
      flex: 1,
      aspectRatio: 1,
      maxHeight: 46,
      borderRadius: 23,
      backgroundColor: colors.backgroundElement,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayChipSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    dayChipPressed: {
      opacity: 0.8,
    },
    dayText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    dayTextSelected: {
      color: colors.accent,
    },
    presetsRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 10,
      justifyContent: 'center',
    },
    presetButton: {
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    presetText: {
      fontSize: 12,
      color: colors.textSecondary,
      textDecorationLine: 'underline',
    },
    errorText: {
      fontSize: 12,
      color: colors.danger,
      marginTop: 6,
      fontWeight: '500',
    },
  });
