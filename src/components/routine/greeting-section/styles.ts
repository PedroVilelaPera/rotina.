import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
    },
    greetingText: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 34,
      letterSpacing: -0.5,
    },
    dateText: {
      fontSize: 15,
      fontWeight: '500',
      color: colors.textSecondary,
      marginTop: 4,
    },
  });
