import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DurationInfoCard,
  ItemDetailsHeader,
  PersonalNoteCard,
  TimeStepperCard,
} from '../components/routine';
import { type ThemeColors } from '../constants/theme';
import { useAuth } from '../hooks/use-auth';
import { useAppAlert } from '../contexts/alert-context';
import { useReminderSync } from '../hooks/use-reminder-sync';
import { useTheme } from '../hooks/use-theme';
import { getRoutineRepository } from '../services/routine-service';
import type { RoutineItem } from '../types/routine';
import {
  formatRecurrenceBadge,
  getTodayLocalDateString,
} from '../utils/routine-daily';

export default function ItemDetailsScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const params = useLocalSearchParams<{ id?: string }>();
  const itemId = typeof params.id === 'string' ? params.id : undefined;

  const repository = getRoutineRepository();
  const { userId: authUserId } = useAuth();
  const { showAlert } = useAppAlert();
  const userId = authUserId ?? 'current-user';
  const todayDate = getTodayLocalDateString();
  const { cancelHabitReminder } = useReminderSync();

  const [item, setItem] = useState<RoutineItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(itemId));
  const [isToggling, setIsToggling] = useState<boolean>(false);
  const [isArchiving, setIsArchiving] = useState<boolean>(false);
  const [isCompletedToday, setIsCompletedToday] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    itemId ? null : 'Identificador do item não informado.'
  );

  useEffect(() => {
    if (!itemId) {
      return;
    }

    let isMounted = true;

    async function loadItemData() {
      try {
        const [fetchedItem, completion] = await Promise.all([
          repository.getItem(userId, itemId as string),
          repository.getCompletion(userId, itemId as string, todayDate),
        ]);

        if (isMounted) {
          if (!fetchedItem) {
            setErrorMessage('Item não encontrado ou arquivado.');
          } else {
            setItem(fetchedItem);
            setIsCompletedToday(Boolean(completion));
            setErrorMessage(null);
          }
        }
      } catch (err) {
        if (isMounted) {
          const msg =
            err instanceof Error ? err.message : 'Falha ao carregar detalhes do item.';
          setErrorMessage(msg);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadItemData();

    return () => {
      isMounted = false;
    };
  }, [itemId, repository, userId, todayDate]);

  // Recarrega se o usuário editar o item na IF03 e voltar à tela de detalhes
  useFocusEffect(
    useCallback(() => {
      if (!itemId) {
        return;
      }

      let isMounted = true;

      async function reloadItemData() {
        try {
          const [fetchedItem, completion] = await Promise.all([
            repository.getItem(userId, itemId as string),
            repository.getCompletion(userId, itemId as string, todayDate),
          ]);

          if (isMounted && fetchedItem) {
            setItem(fetchedItem);
            setIsCompletedToday(Boolean(completion));
          }
        } catch {
          // Fallback silencioso ao retornar o foco
        }
      }

      void reloadItemData();

      return () => {
        isMounted = false;
      };
    }, [itemId, repository, userId, todayDate])
  );

  // Abrir tela de edição completa IF03 [RF004]
  const handlePressEdit = () => {
    if (!item) return;
    router.push({ pathname: '/item-form', params: { id: item.id } });
  };

  // Concluir ou desfazer conclusão hoje [RF005]
  const handleToggleCompleteToday = async () => {
    if (!item) return;

    setIsToggling(true);
    const wasCompleted = isCompletedToday;
    setIsCompletedToday(!wasCompleted);

    try {
      await repository.toggleCompletion(
        userId,
        {
          id: item.id,
          type: item.type,
          scheduledTime: item.scheduledTime,
        },
        todayDate
      );
    } catch (err) {
      // Rollback se falhar
      setIsCompletedToday(wasCompleted);
      const msg = err instanceof Error ? err.message : 'Falha ao alternar conclusão.';
      showAlert('Erro', msg);
    } finally {
      setIsToggling(false);
    }
  };

  // Exclusão lógica (arquivamento) preservando histórico de conquistas [RF006]
  const handleArchive = async () => {
    if (!item || !itemId || isArchiving) return;

    setIsArchiving(true);
    setErrorMessage(null);

    try {
      // 1. Atualiza isActive = false no Firestore mantendo intactos os documentos em completions [RF006]
      await repository.archiveItem(userId, itemId);

      // 2. Cancela notificações locais do item se for hábito (integração com Frente 3) [RF006]
      if (item.type === 'habit') {
        try {
          await cancelHabitReminder(itemId);
        } catch {
          // Falha em notificação não bloqueia a exclusão lógica
        }
      }

      // 3. Retorna à IF02
      router.back();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha ao excluir item da rotina.';
      setErrorMessage(msg);
      setIsArchiving(false);
      showAlert('Erro', msg);
    }
  };

  // Diálogo de confirmação antes de arquivar [RF006, IF04]
  const handleConfirmArchive = () => {
    if (isArchiving || !item) return;

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(
              'Tem certeza de que deseja remover este item da sua rotina? Seu histórico de conquistas continuará salvo.'
            )
          : true;
      if (confirmed) {
        void handleArchive();
      }
    } else {
      showAlert(
        'Excluir da rotina',
        'Tem certeza de que deseja remover este item da sua rotina? Seu histórico de conquistas continuará salvo.',
        [
          {
            text: 'Cancelar',
            style: 'cancel',
          },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: () => {
              void handleArchive();
            },
          },
        ],
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.accent} />
          <Text style={styles.loadingText}>Carregando detalhes do item...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!item || errorMessage) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {errorMessage ?? 'Item não encontrado.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            style={styles.backSimpleButton}
            onPress={() => router.back()}>
            <Text style={styles.backSimpleText}>Voltar para a rotina</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const recurrenceLabel = formatRecurrenceBadge(item);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header simétrico e alinhado: botão voltar < | logo rotina. centralizado | botão engrenagem [IF04] */}
      <ItemDetailsHeader
        itemType={item.type}
        onPressBack={() => router.back()}
        onPressEdit={handlePressEdit}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Categoria e Badge de Frequência */}
        <View style={styles.badgeRow}>
          {item.category && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
          )}

          <View style={styles.recurrenceBadge}>
            <Text style={styles.recurrenceBadgeText}>{recurrenceLabel}</Text>
          </View>
        </View>

        {/* Título em Destaque */}
        <Text style={styles.titleText}>{item.title}</Text>

        {/* Grade de Cards: Horário e Duração lado a lado na mesma linha */}
        <View style={styles.cardsRow}>
          <TimeStepperCard
            scheduledTime={item.scheduledTime}
            label={item.type === 'habit' ? 'Início' : 'Horário'}
          />

          <DurationInfoCard
            durationMinutes={item.durationMinutes}
            label="Duração"
          />
        </View>

        {/* Nota Pessoal (Modo Estritamente Read-Only com altura proporcional) [IF04] */}
        <PersonalNoteCard note={item.note} />

        {/* Barra Inferior com Concluir Hoje e Excluir da rotina [IF04, RF005, RF006] */}
        <View style={styles.bottomActionsBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isCompletedToday ? 'Desfazer conclusão de hoje' : 'Concluir hoje'
            }
            disabled={isToggling || isArchiving}
            style={({ pressed }) => [
              styles.completeTodayButton,
              isCompletedToday && styles.completeTodayButtonActive,
              pressed && styles.completeTodayButtonPressed,
            ]}
            onPress={handleToggleCompleteToday}>
            <View style={styles.completeTodayContent}>
              {isCompletedToday && (
                <SymbolView
                  name={{
                    ios: 'checkmark',
                    android: 'check',
                    web: 'check',
                  }}
                  size={15}
                  tintColor={colors.accent}
                />
              )}
              <Text
                style={[
                  styles.completeTodayText,
                  isCompletedToday && styles.completeTodayTextActive,
                ]}>
                {isCompletedToday ? 'Concluído hoje' : 'Concluir hoje'}
              </Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Excluir item da rotina"
            disabled={isArchiving || isToggling}
            android_ripple={{ color: colors.backgroundSelected, borderless: false }}
            style={({ pressed }) => [
              styles.archiveButton,
              pressed && styles.archiveButtonPressed,
              isArchiving && styles.archiveButtonDisabled,
            ]}
            onPress={handleConfirmArchive}>
            {isArchiving ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <Text style={styles.archiveButtonText}>Excluir da rotina</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: 14,
      paddingTop: 8,
      paddingBottom: 28,
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    loadingText: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 16,
    },
    errorText: {
      fontSize: 15,
      color: colors.danger,
      textAlign: 'center',
    },
    backSimpleButton: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: colors.backgroundElement,
      borderRadius: 8,
      borderColor: colors.border,
      borderWidth: 1,
    },
    backSimpleText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.accent,
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 8,
    },
    categoryBadge: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    categoryBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.accent,
    },
    recurrenceBadge: {
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    recurrenceBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    titleText: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 30,
      marginBottom: 14,
    },
    cardsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    bottomActionsBar: {
      borderTopColor: colors.border,
      borderTopWidth: 1,
      paddingTop: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    completeTodayButton: {
      flex: 1,
      paddingVertical: 12,
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderColor: colors.border,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    completeTodayContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    completeTodayButtonActive: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.accent,
    },
    completeTodayButtonPressed: {
      transform: [{ scale: 0.96 }],
    },
    completeTodayText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    completeTodayTextActive: {
      color: colors.accent,
    },
    archiveButton: {
      flex: 1,
      paddingVertical: 12,
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderColor: colors.border,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    archiveButtonPressed: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.danger,
      transform: [{ scale: 0.98 }],
    },
    archiveButtonDisabled: {
      opacity: 0.6,
    },
    archiveButtonText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.danger,
    },
  });
