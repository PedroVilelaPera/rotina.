import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DurationPicker,
  ItemFormHeader,
  ItemTypeSelector,
  RecurrenceSelector,
  TimePickerField,
} from '../components/routine';
import { type ThemeColors } from '../constants/theme';
import { Colors } from '../constants/theme';
import { useAuth } from '../hooks/use-auth';
import { useItemForm } from '../hooks/use-item-form';
import { useReminderSync } from '../hooks/use-reminder-sync';
import { useTheme } from '../hooks/use-theme';
import { getRoutineRepository } from '../services/routine-service';
import type { ItemType } from '../types/routine';

const CATEGORY_SUGGESTIONS = ['Saúde', 'Foco', 'Trabalho', 'Estudos', 'Pessoal'];

export default function ItemFormScreen() {
  const router = useRouter();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { userId: authUserId } = useAuth();
  const params = useLocalSearchParams<{ id?: string; initialType?: string }>();

  const itemId = typeof params.id === 'string' ? params.id : undefined;
  const initialType =
    params.initialType === 'habit' || params.initialType === 'task'
      ? (params.initialType as ItemType)
      : 'task';

  const repository = getRoutineRepository();
  const userId = authUserId ?? 'current-user';
  const { cancelHabitReminder } = useReminderSync();
  const [isArchiving, setIsArchiving] = useState<boolean>(false);

  const {
    type,
    title,
    category,
    scheduledTime,
    durationMinutes,
    recurrenceKind,
    daysOfWeek,
    targetDate,
    note,
    isLoading,
    isSubmitting,
    isEditing,
    errors,
    generalError,
    setType,
    setTitle,
    setCategory,
    setScheduledTime,
    setDurationMinutes,
    setRecurrenceKind,
    toggleDayOfWeek,
    setDaysOfWeek,
    setNote,
    submit,
  } = useItemForm({
    userId,
    itemId,
    initialType,
    onSuccess: () => {
      router.back();
    },
  });

  const screenTitle = isEditing
    ? type === 'habit'
      ? 'Editar Hábito'
      : 'Editar Tarefa'
    : type === 'habit'
      ? 'Novo Hábito'
      : 'Nova Tarefa';

  const submitButtonLabel = isSubmitting
    ? 'Salvando...'
    : isEditing
      ? 'Salvar alterações'
      : type === 'habit'
        ? 'Criar hábito'
        : 'Criar tarefa';

  // Exclusão lógica (arquivamento) no modo de edição [RF006, IF03]
  const handleArchive = async () => {
    if (!itemId || isArchiving) return;

    setIsArchiving(true);

    try {
      // 1. Atualiza isActive = false no Firestore mantendo intactos os registros [RF006]
      await repository.archiveItem(userId, itemId);

      // 2. Cancela notificações locais do item se for hábito [RF006]
      if (type === 'habit') {
        try {
          await cancelHabitReminder(itemId);
        } catch {
          // Falha em notificação não bloqueia a exclusão lógica
        }
      }

      // 3. Retorna para a tela inicial (IF02)
      router.replace('/(tabs)');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha ao excluir item da rotina.';
      setIsArchiving(false);
      Alert.alert('Erro', msg);
    }
  };

  // Diálogo de confirmação antes de arquivar [RF006, IF03]
  const handleConfirmArchive = () => {
    if (isArchiving || !itemId) return;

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
      Alert.alert(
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
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <ItemFormHeader
        title={screenTitle}
        onClose={() => router.back()}
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.loadingText}>Carregando dados do item...</Text>
            </View>
          ) : (
            <>
              {/* Erro Geral (se houver) */}
              {generalError && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{generalError}</Text>
                </View>
              )}

              {/* Modo de criação: seletor de tipo | Modo de edição: badge contextual explícito [IF03] */}
              {isEditing ? (
                <View
                  style={styles.editingContextBadge}
                  accessibilityRole="text"
                  accessibilityLabel={`Editando ${type === 'habit' ? 'Hábito recorrente' : 'Tarefa do dia'}`}>
                  <View style={styles.badgeIndicator} />
                  <Text style={styles.editingContextText}>
                    {type === 'habit' ? 'Hábito recorrente' : 'Tarefa do dia'}
                  </Text>
                </View>
              ) : (
                <ItemTypeSelector
                  value={type}
                  onChange={setType}
                />
              )}

              {/* Campo Título (Obrigatório, 1-80 caracteres) [Gestao da Rotina.RF002, RF003] */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>
                    Título <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <Text
                    style={[
                      styles.counterText,
                      title.length > 80 && styles.counterTextError,
                    ]}>
                    {title.length}/80
                  </Text>
                </View>

                <TextInput
                  accessibilityLabel="Título do item"
                  placeholder={
                    type === 'habit'
                      ? 'Ex.: Meditar por 15 minutos'
                      : 'Ex.: Entregar declaração de imposto'
                  }
                  placeholderTextColor={colors.textSecondary}
                  value={title}
                  onChangeText={setTitle}
                  maxLength={80}
                  style={[
                    styles.textInput,
                    Boolean(errors.title) && styles.inputError,
                  ]}
                />
                {errors.title && (
                  <Text style={styles.errorText}>{errors.title}</Text>
                )}
              </View>

              {/* Campo Categoria (Opcional) */}
              <View style={styles.section}>
                <Text style={styles.label}>Categoria (opcional)</Text>
                <TextInput
                  accessibilityLabel="Categoria opcional"
                  placeholder="Ex.: Saúde, Trabalho, Foco, Estudos"
                  placeholderTextColor={colors.textSecondary}
                  value={category}
                  onChangeText={setCategory}
                  maxLength={40}
                  style={styles.textInput}
                />
                {/* Sugestões rápidas de categoria */}
                <View style={styles.suggestionsRow}>
                  {CATEGORY_SUGGESTIONS.map((sug) => (
                    <Pressable
                      key={sug}
                      accessibilityRole="button"
                      accessibilityLabel={`Categoria rápida: ${sug}`}
                      style={({ pressed }) => [
                        styles.suggestionChip,
                        category === sug && styles.suggestionChipSelected,
                        pressed && styles.suggestionChipPressed,
                      ]}
                      onPress={() => setCategory(category === sug ? '' : sug)}>
                      <Text
                        style={[
                          styles.suggestionText,
                          category === sug && styles.suggestionTextSelected,
                        ]}>
                        {sug}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Campos específicos: Hábito vs Tarefa */}
              {type === 'habit' ? (
                <>
                  {/* Horário de Início (Obrigatório para hábito) [RF003] */}
                  <TimePickerField
                    label="Horário de início"
                    value={scheduledTime}
                    onChange={setScheduledTime}
                    isRequired={true}
                    errorMessage={errors.scheduledTime}
                  />

                  {/* Duração Planejada (15m / 30m / 45m / 1h) [RF003] */}
                  <DurationPicker
                    label="Duração planejada"
                    value={durationMinutes}
                    onChange={setDurationMinutes}
                  />

                  {/* Recorrência (Diário ou Semanal com >= 1 dia) [RF003] */}
                  <RecurrenceSelector
                    kind={recurrenceKind}
                    daysOfWeek={daysOfWeek}
                    onKindChange={setRecurrenceKind}
                    onToggleDay={toggleDayOfWeek}
                    onSetDays={setDaysOfWeek}
                    errorMessage={errors.recurrence}
                  />
                </>
              ) : (
                <>
                  {/* Data Alvo da Tarefa (Padrão: Hoje) [RF002] */}
                  <View style={styles.targetDateBanner}>
                    <SymbolView
                      name={{
                        ios: 'calendar',
                        android: 'calendar_today',
                        web: 'calendar_today',
                      }}
                      size={20}
                      tintColor={colors.accent}
                      fallback={<Text style={styles.targetDateIconFallback}>◈</Text>}
                    />
                    <View style={styles.targetDateTexts}>
                      <Text style={styles.targetDateTitle}>Programada para</Text>
                      <Text style={styles.targetDateSubtitle}>
                        Hoje ({targetDate})
                      </Text>
                    </View>
                  </View>

                  {/* Horário Opcional para Tarefa [RF002] */}
                  <TimePickerField
                    label="Horário planejado (opcional)"
                    value={scheduledTime}
                    onChange={setScheduledTime}
                    isRequired={false}
                    errorMessage={errors.scheduledTime}
                  />

                  {/* Duração Estimada Opcional para Tarefa [RF002] */}
                  <DurationPicker
                    label="Duração estimada"
                    value={durationMinutes}
                    onChange={setDurationMinutes}
                  />
                </>
              )}

              {/* Campo Nota Pessoal (Opcional, até 280 caracteres) [IF03] */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Nota pessoal (opcional)</Text>
                  <Text
                    style={[
                      styles.counterText,
                      note.length > 280 && styles.counterTextError,
                    ]}>
                    {note.length}/280
                  </Text>
                </View>

                <TextInput
                  accessibilityLabel="Nota pessoal opcional"
                  placeholder="Adicione um contexto pessoal ou lembrete de incentivo..."
                  placeholderTextColor={colors.textSecondary}
                  value={note}
                  onChangeText={setNote}
                  maxLength={280}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={[
                    styles.textArea,
                    Boolean(errors.note) && styles.inputError,
                  ]}
                />
                {errors.note && (
                  <Text style={styles.errorText}>{errors.note}</Text>
                )}
              </View>

              {/* Botão Largo de Ação Principal */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={submitButtonLabel}
                accessibilityState={{ disabled: isSubmitting || isArchiving }}
                disabled={isSubmitting || isArchiving}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && !isSubmitting && !isArchiving && styles.submitButtonPressed,
                  (isSubmitting || isArchiving) && styles.submitButtonDisabled,
                ]}
                onPress={() => void submit()}>
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={colors.onAccent} />
                ) : (
                  <Text style={styles.submitButtonText}>{submitButtonLabel}</Text>
                )}
              </Pressable>

              {/* Botão de Exclusão no Modo de Edição [RF006, IF03] */}
              {isEditing && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Excluir item da rotina"
                  accessibilityState={{ disabled: isArchiving || isSubmitting }}
                  disabled={isArchiving || isSubmitting}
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
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    keyboardAvoid: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 40,
    },
    loadingContainer: {
      paddingVertical: 64,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    loadingText: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    errorBanner: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.danger,
      borderWidth: 1,
      borderRadius: 10,
      padding: 12,
      marginBottom: 16,
    },
    errorBannerText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '500',
    },
    editingContextBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginBottom: 20,
    },
    badgeIndicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    editingContextText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.accent,
    },
    section: {
      marginBottom: 20,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 8,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    requiredStar: {
      color: colors.accent,
    },
    counterText: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    counterTextError: {
      color: colors.danger,
      fontWeight: '600',
    },
    textInput: {
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    textArea: {
      backgroundColor: colors.backgroundElement,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
      minHeight: 110,
    },
    inputError: {
      borderColor: colors.danger,
    },
    errorText: {
      fontSize: 12,
      color: colors.danger,
      marginTop: 6,
      fontWeight: '500',
    },
    suggestionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 8,
    },
    suggestionChip: {
      paddingVertical: 4,
      paddingHorizontal: 10,
      backgroundColor: colors.backgroundElement,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
    },
    suggestionChipSelected: {
      backgroundColor: colors.backgroundSelected,
    },
    suggestionChipPressed: {
      opacity: 0.8,
    },
    suggestionText: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    suggestionTextSelected: {
      color: colors.accent,
      fontWeight: '600',
    },
    targetDateBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.backgroundElement,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 12,
      marginBottom: 20,
      gap: 12,
    },
    targetDateIconFallback: {
      fontSize: 20,
      color: colors.accent,
    },
    targetDateTexts: {
      flex: 1,
    },
    targetDateTitle: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    targetDateSubtitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginTop: 2,
    },
    submitButton: {
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
    },
    submitButtonPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.99 }],
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.onAccent,
    },
    archiveButton: {
      marginTop: 12,
      paddingVertical: 14,
      backgroundColor: colors.backgroundElement,
      borderRadius: 12,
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
      fontSize: 15,
      fontWeight: '700',
      color: colors.danger,
    },
  });
