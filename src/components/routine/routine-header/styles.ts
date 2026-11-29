import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 8,
    },
    logoRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    logoText: {
      fontSize: 26,
      fontWeight: '700',
      color: colors.text,
      letterSpacing: -0.5,
    },
    logoDot: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.accent,
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    addButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButtonPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.96 }],
    },
    addIcon: {
      fontSize: 22,
      fontWeight: '600',
      color: colors.onAccent,
      marginTop: -2,
    },
    profileButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileButtonPressed: {
      backgroundColor: colors.backgroundSelected,
    },
    profileText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
  });
