import { StyleSheet } from 'react-native';

import { Colors } from '../../../../constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundElement,
    borderRadius: 12,
    borderColor: Colors.border,
    borderWidth: 1,
    padding: 11,
    marginBottom: 16,
    minHeight: 160,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  contentContainer: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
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
    color: Colors.text,
  },
  emptyNoteText: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
