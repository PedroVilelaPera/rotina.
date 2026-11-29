import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../../../hooks/use-theme';
import type { DurationMinutes } from '../../../../types/routine';

import { createStyles } from './styles';

export interface DurationInfoCardProps {
  durationMinutes: DurationMinutes;
  label?: string;
}

export function DurationInfoCard({
  durationMinutes,
  label = 'Duração',
}: DurationInfoCardProps) {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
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
