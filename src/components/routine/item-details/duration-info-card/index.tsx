import React from 'react';
import { Text, View } from 'react-native';

import type { DurationMinutes } from '../../../../types/routine';

import { styles } from './styles';

export interface DurationInfoCardProps {
  durationMinutes: DurationMinutes;
  label?: string;
}

export function DurationInfoCard({
  durationMinutes,
  label = 'Duração',
}: DurationInfoCardProps) {
  const formattedDuration =
    durationMinutes === 60 ? '1h' : `${durationMinutes} min`;

  return (
    <View style={styles.card}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      <View style={styles.displayContainer}>
        <Text style={styles.durationValue}>{formattedDuration}</Text>
      </View>
    </View>
  );
}
