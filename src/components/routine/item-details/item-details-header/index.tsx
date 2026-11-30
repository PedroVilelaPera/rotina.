import { SymbolView } from 'expo-symbols';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../../hooks/use-theme';
import type { ItemType } from '../../../../types/routine';

import { createStyles } from './styles';

export interface ItemDetailsHeaderProps {
  itemType?: ItemType;
  onPressBack: () => void;
  onPressEdit: () => void;
}

export function ItemDetailsHeader({
  itemType = 'task',
  onPressBack,
  onPressEdit,
}: ItemDetailsHeaderProps) {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const editA11yLabel = itemType === 'habit' ? 'Editar Hábito' : 'Editar Tarefa';

  return (
    <View style={styles.container}>
      {/* Título/Logo centralizado rigorosamente na horizontal */}
      <View style={styles.centerContainer} pointerEvents="none">
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>
            rotina
            <Text style={styles.logoDot}>.</Text>
          </Text>
        </View>
      </View>

      {/* Botão circular de voltar à esquerda */}
      <View style={styles.leftRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a rotina"
          hitSlop={12}
          android_ripple={{ color: colors.backgroundSelected, borderless: true }}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
          onPress={onPressBack}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
      </View>

      {/* Botão circular com ícone de engrenagem à direita (espelhando o botão da esquerda) */}
      <View style={styles.rightRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={editA11yLabel}
          hitSlop={12}
          android_ripple={{ color: colors.backgroundSelected, borderless: true }}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
          onPress={onPressEdit}>
          <SymbolView
            name={{
              ios: 'gearshape',
              android: 'settings',
              web: 'settings',
            }}
            size={18}
            tintColor={colors.text}
          />
        </Pressable>
      </View>
    </View>
  );
}
