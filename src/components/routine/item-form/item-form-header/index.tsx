import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { Colors } from '../../../../constants/theme';

import { styles } from './styles';

export interface ItemFormHeaderProps {
  title: string;
  onClose: () => void;
}

export function ItemFormHeader({
  title,
  onClose,
}: ItemFormHeaderProps) {
  return (
    <View style={styles.container}>
      {/* Título Centralizado em Absoluto para alinhamento geométrico perfeito */}
      <View style={styles.titleContainer} pointerEvents="none">
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar formulário"
        hitSlop={12}
        android_ripple={{ color: Colors.backgroundSelected, borderless: true }}
        style={({ pressed }) => [
          styles.closeButton,
          pressed && styles.buttonPressed,
        ]}
        onPress={onClose}>
        <SymbolView
          name={{
            ios: 'xmark',
            android: 'close',
            web: 'close',
          }}
          size={14}
          tintColor={Colors.textSecondary}
          fallback={<Text style={styles.closeIconFallback}>✕</Text>}
        />
      </Pressable>

      {/* Espaçador à direita espelhando a largura do closeButton (36px) para simetria visual */}
      <View style={styles.spacerRight} pointerEvents="none" />
    </View>
  );
}
