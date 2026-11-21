import React from 'react';
import { Text, View } from 'react-native';

import { styles } from './styles';

export interface PersonalNoteCardProps {
  note?: string | null;
  label?: string;
}

export function PersonalNoteCard({
  note,
  label = 'Nota Pessoal',
}: PersonalNoteCardProps) {
  const hasNote = Boolean(note && note.trim().length > 0);

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.contentContainer,
          !hasNote && styles.emptyContentContainer,
        ]}>
        {hasNote ? (
          <Text style={styles.noteText}>{note?.trim()}</Text>
        ) : (
          <Text style={styles.emptyNoteText}>Nenhuma anotação pessoal adicionada.</Text>
        )}
      </View>
    </View>
  );
}
