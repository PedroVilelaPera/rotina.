import React from 'react';
import { Text, View } from 'react-native';

import type { LocalTimeString } from '../../../../types/routine';

import { styles } from './styles';

export interface TimeStepperCardProps {
  scheduledTime: LocalTimeString | null;
  label?: string;
}

export function TimeStepperCard({
  scheduledTime,
  label = 'Horário planejado',
}: TimeStepperCardProps) {
  const displayTime = scheduledTime ?? 'Sem horário definido';
  const hasTime = Boolean(scheduledTime);

  return (
    <View style={styles.card}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      <View style={styles.displayContainer}>
        <Text style={[styles.timeValue, !hasTime && styles.emptyTimeValue]}>
          {displayTime}
        </Text>
      </View>
    </View>
  );
}
