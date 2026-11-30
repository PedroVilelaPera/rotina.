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
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      minHeight: 64,
    },
    titleContainer: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 12,
      bottom: 16,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 48,
    },
    closeButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.backgroundElement,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    buttonPressed: {
      opacity: 0.7,
    },
    closeIconFallback: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: '700',
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    spacerRight: {
      width: 36,
      height: 36,
      zIndex: 1,
    },
  });
