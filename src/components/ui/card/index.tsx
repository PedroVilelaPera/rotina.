import React, { useMemo } from 'react';
import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { type SpacingTokens, tokens } from '@/theme/tokens';

import { createStyles } from './styles';

export type CardVariant = 'default' | 'elevated';
export type CardPadding = keyof SpacingTokens | 'none';

export interface CardProps extends ViewProps {
  variant?: CardVariant;
  padding?: CardPadding;
}

export function Card({
  variant = 'default',
  padding = 'lg',
  style,
  children,
  ...rest
}: CardProps) {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const paddingStyle = padding === 'none' ? undefined : { padding: tokens.spacing[padding] };

  return (
    <View
      style={[
        styles.base,
        variant === 'elevated' ? styles.elevated : styles.default,
        paddingStyle,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}
