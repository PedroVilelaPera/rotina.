import { StyleSheet } from 'react-native';

import { type ThemeColors } from '../../../constants/theme';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    swipeableContainer: {
      marginHorizontal: 20,
      marginBottom: 10,
      borderRadius: 14,
      backgroundColor: colors.backgroundElement,
      overflow: 'hidden',
    },
    childrenContainer: {
      borderRadius: 14,
      backgroundColor: colors.backgroundElement,
      overflow: 'hidden',
    },
    swipeAction: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      borderRadius: 14,
    },
    swipeActionLeft: {
      justifyContent: 'flex-start',
    },
    swipeActionRight: {
      justifyContent: 'flex-end',
    },
    swipeActionComplete: {
      backgroundColor: colors.accent,
    },
    swipeActionUndo: {
      backgroundColor: colors.backgroundSelected,
    },
    swipeActionSymbol: {
      marginRight: 6,
    },
    swipeActionIcon: {
      fontSize: 18,
      fontWeight: '700',
      marginRight: 6,
    },
    swipeActionText: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
    swipeActionContentComplete: {
      color: colors.onAccent,
    },
    swipeActionContentUndo: {
      color: colors.text,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.backgroundElement,
      borderRadius: 14,
      borderColor: colors.border,
      borderWidth: 1,
      paddingVertical: 14,
      paddingHorizontal: 16,
      overflow: 'hidden',
    },
    cardCompleted: {
      opacity: 0.75,
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginLeft: 10,
    },
    actionButton: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
    actionButtonPressed: {
      transform: [{ scale: 0.92 }],
      opacity: 0.6,
    },
    checkbox: {
      width: 26,
      height: 26,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    checkboxUnchecked: {
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: 'transparent',
    },
    checkboxChecked: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
      borderWidth: 2,
    },
    checkboxPressed: {
      transform: [{ scale: 0.92 }],
    },
    checkmarkIcon: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.onAccent,
      marginTop: -1,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      lineHeight: 22,
    },
    titleCompleted: {
      color: colors.textSecondary,
      textDecorationLine: 'line-through',
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 6,
    },
    badge: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    badgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.accent,
    },
    badgeMuted: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    badgeMutedText: {
      fontSize: 11,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    badgeCategory: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    badgeCategoryText: {
      fontSize: 11,
      fontWeight: '500',
      color: colors.textSecondary,
    },
  });
