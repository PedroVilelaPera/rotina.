import { StyleSheet } from 'react-native';

import { type ThemeColors } from '@/constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: colors.background,
      borderTopColor: colors.border,
    },
    labelSelected: {
      color: colors.text,
    },
  });
