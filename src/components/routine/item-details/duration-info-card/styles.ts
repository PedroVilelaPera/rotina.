import { StyleSheet } from 'react-native';

import { Colors } from '../../../../constants/theme';

export const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.backgroundElement,
    borderRadius: 12,
    borderColor: Colors.border,
    borderWidth: 1,
    padding: 11,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  displayContainer: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  durationValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
});
