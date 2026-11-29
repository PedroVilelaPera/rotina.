import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      position: 'relative',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 12,
      minHeight: 56,
    },
    centerContainer: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    leftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 1,
    },
    rightRow: {
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 1,
    },
    actionButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionButtonPressed: {
      backgroundColor: colors.backgroundSelected,
      transform: [{ scale: 0.94 }],
    },
    backIcon: {
      fontSize: 26,
      fontWeight: '400',
      color: colors.text,
      marginTop: -4,
    },
    logoRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    logoText: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
      letterSpacing: -0.5,
    },
    logoDot: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.accent,
    },
  });
