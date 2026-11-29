import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../../hooks/use-theme';

import { createStyles } from './styles';

export interface GreetingSectionProps {
  greeting: string;
  dateExtenso: string;
}

export function GreetingSection({ greeting, dateExtenso }: GreetingSectionProps) {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.greetingText}>{greeting}</Text>
      <Text style={styles.dateText}>{dateExtenso}</Text>
    </View>
  );
}
