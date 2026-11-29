import { SymbolView } from 'expo-symbols';
import React, { useMemo, useRef } from 'react';
import { Platform, Pressable, Text, Vibration, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { type ThemeColors } from '../../../constants/theme';
import { useTheme } from '../../../hooks/use-theme';
import type { RoutineItem } from '../../../types/routine';

import { createStyles } from './styles';

export interface RoutineItemCardProps {
  item: RoutineItem;
  isCompleted: boolean;
  onToggle: (item: RoutineItem) => void;
  onPressDetails?: (item: RoutineItem) => void;
  onPressEdit?: (item: RoutineItem) => void;
}

interface SwipeActionProps {
  isCompleted: boolean;
  side: 'left' | 'right';
  progress: SharedValue<number>;
  colors: ThemeColors;
  styles: ReturnType<typeof createStyles>;
}

function SwipeAction({ isCompleted, side, progress, colors, styles }: SwipeActionProps) {
  // Oculta a camada de fundo quando o card estiver fechado em repouso (evita vazamento em bordas arredondadas)
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value > 0.05 ? 1 : 0,
  }));

  const contentColor = isCompleted ? colors.text : colors.onAccent;
  const contentTextStyle = isCompleted
    ? styles.swipeActionContentUndo
    : styles.swipeActionContentComplete;

  return (
    <Animated.View
      style={[
        styles.swipeAction,
        side === 'left' ? styles.swipeActionLeft : styles.swipeActionRight,
        isCompleted ? styles.swipeActionUndo : styles.swipeActionComplete,
        animatedStyle,
      ]}>
      <SymbolView
        name={{
          ios: isCompleted ? 'arrow.uturn.backward' : 'checkmark',
          android: isCompleted ? 'undo' : 'check',
          web: isCompleted ? 'undo' : 'check',
        }}
        size={18}
        tintColor={contentColor}
        style={styles.swipeActionSymbol}
        fallback={
          <Text style={[styles.swipeActionIcon, contentTextStyle]}>
            {isCompleted ? '↺' : '✓'}
          </Text>
        }
      />
      <Text style={[styles.swipeActionText, contentTextStyle]}>
        {isCompleted ? 'Desfazer' : 'Concluir'}
      </Text>
    </Animated.View>
  );
}

export function RoutineItemCard({
  item,
  isCompleted,
  onToggle,
  onPressDetails,
  onPressEdit,
}: RoutineItemCardProps) {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const swipeableRef = useRef<SwipeableMethods | null>(null);

  const handleSwipeTrigger = () => {
    // Fecha o painel de swipe imediatamente
    swipeableRef.current?.close();

    // Feedback tátil leve [IF02, Usabilidade.NF002]
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(10);
      } catch {
        // Fallback silencioso se vibração não estiver disponível no dispositivo
      }
    }

    // Alternância de conclusão sem pop-up bloqueante [NF002, RF005]
    onToggle(item);
  };

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      containerStyle={styles.swipeableContainer}
      childrenContainerStyle={styles.childrenContainer}
      friction={2}
      leftThreshold={40}
      rightThreshold={40}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={(progress) => (
        <SwipeAction
          isCompleted={isCompleted}
          side="left"
          progress={progress}
          colors={colors}
          styles={styles}
        />
      )}
      renderRightActions={(progress) => (
        <SwipeAction
          isCompleted={isCompleted}
          side="right"
          progress={progress}
          colors={colors}
          styles={styles}
        />
      )}
      onSwipeableOpen={handleSwipeTrigger}>
      <View
        accessibilityRole="none"
        style={[
          styles.card,
          isCompleted && styles.cardCompleted,
        ]}>
        {/* Checkbox de 1 toque [Usabilidade.NF002, Gestao da Rotina.RF005] */}
        <Pressable
          hitSlop={12}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isCompleted }}
          accessibilityLabel={`Marcar ${item.title}`}
          style={({ pressed }) => [
            styles.checkbox,
            isCompleted ? styles.checkboxChecked : styles.checkboxUnchecked,
            pressed && styles.checkboxPressed,
          ]}
          onPress={() => onToggle(item)}>
          {isCompleted && (
            <SymbolView
              name={{
                ios: 'checkmark',
                android: 'check',
                web: 'check',
              }}
              size={14}
              tintColor={colors.onAccent}
              fallback={<Text style={styles.checkmarkIcon}>✓</Text>}
            />
          )}
        </Pressable>

        {/* Conteúdo Central: Toque no corpo do card abre IF04 [Critérios de Aceite] */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes de ${item.title}`}
          android_ripple={{ color: colors.backgroundSelected, borderless: false }}
          style={styles.content}
          onPress={() => onPressDetails?.(item)}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              isCompleted && styles.titleCompleted,
            ]}>
            {item.title}
          </Text>

          {/* Metadados / Badges */}
          <View style={styles.metaRow}>
            {item.scheduledTime && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.scheduledTime}</Text>
              </View>
            )}

            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.durationMinutes}m</Text>
            </View>

            <View style={styles.badgeMuted}>
              <Text style={styles.badgeMutedText}>
                {item.type === 'habit' ? 'Hábito' : 'Tarefa'}
              </Text>
            </View>

            {item.category && (
              <View style={styles.badgeCategory}>
                <Text style={styles.badgeCategoryText}>{item.category}</Text>
              </View>
            )}
          </View>
        </Pressable>

        {/* Ações à direita: Detalhes (IF04) e Edição (IF03) */}
        <View style={styles.actionsRow}>
          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Ver detalhes de ${item.title}`}
            android_ripple={{ color: colors.backgroundSelected, borderless: true }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
            onPress={() => onPressDetails?.(item)}>
            <SymbolView
              name={{
                ios: 'info.circle',
                android: 'info',
                web: 'info',
              }}
              size={18}
              tintColor={colors.textSecondary}
            />
          </Pressable>

          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${item.title}`}
            android_ripple={{ color: colors.backgroundSelected, borderless: true }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
            onPress={() => (onPressEdit ? onPressEdit(item) : onPressDetails?.(item))}>
            <SymbolView
              name={{
                ios: 'gearshape',
                android: 'settings',
                web: 'settings',
              }}
              size={18}
              tintColor={colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}
