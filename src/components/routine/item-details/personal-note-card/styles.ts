import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.backgroundElement,
      borderRadius: 12,
      borderColor: colors.border,
      borderWidth: 1,
      padding: 11,
      marginBottom: 16,
      minHeight: 160,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 8,
      textAlign: 'center',
    },
    contentContainer: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      padding: 10,
      flex: 1,
      minHeight: 110,
    },
    emptyContentContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    noteText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.text,
    },
    emptyNoteText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.textSecondary,
      fontStyle: 'italic',
      textAlign: 'center',
    },
  });
