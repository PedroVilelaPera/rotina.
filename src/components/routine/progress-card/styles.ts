import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.backgroundElement,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: 1,
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    title: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    subtitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginTop: 2,
    },
    percentageText: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.accent,
    },
    badgeSuccess: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.accent,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    badgeSuccessText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
    },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.backgroundSelected,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      backgroundColor: colors.accent,
      borderRadius: 4,
    },
  });
