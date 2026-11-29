import { StyleSheet } from 'react-native';

import { type ThemeColors } from '@/constants/theme';
import { tokens } from '@/theme/tokens';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      borderRadius: tokens.radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    default: {
      backgroundColor: colors.backgroundElement,
    },
    elevated: {
      backgroundColor: colors.backgroundSelected,
    },
  });
