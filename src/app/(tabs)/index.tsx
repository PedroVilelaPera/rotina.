import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  EmptyRoutineState,
  GreetingSection,
  ProgressCard,
  RoutineHeader,
  RoutineItemCard,
} from '../../components/routine';
import { type ThemeColors } from '../../constants/theme';
import { useTheme } from '../../hooks/use-theme';
import { useRoutineDaily } from '../../hooks/use-routine-daily';
import { useFollowUpPrompts } from '../../hooks/use-follow-up-prompts';
import type { RoutineItem } from '../../types/routine';

export default function RoutineScreen() {
  useFollowUpPrompts();
  const router = useRouter();
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    dailyItems,
    completedIds,
    progress,
    isLoading,
    isRefreshing,
    errorMessage,
    dateExtenso,
    greeting,
    toggleItem,
    refresh,
    silentRefresh,
  } = useRoutineDaily();

  // Atualização silenciosa em background ao retornar de modais (evita piscar o indicador do SwipeRefreshLayout)
  useFocusEffect(
    useCallback(() => {
      void silentRefresh();
    }, [silentRefresh])
  );

  const handlePressAdd = () => {
    router.push('/item-form');
  };

  const handlePressProfile = () => {
    // Será integrado ao redirecionamento para Ajustes/IF06
  };

  const handlePressDetails = (item: RoutineItem) => {
    router.push({ pathname: '/item-details', params: { id: item.id } });
  };

  const handlePressEdit = (item: RoutineItem) => {
    router.push({ pathname: '/item-form', params: { id: item.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header Fixo [IF02] */}
      <RoutineHeader
        onPressAdd={handlePressAdd}
        onPressProfile={handlePressProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.backgroundElement}
          />
        }>
        {/* Saudação e Data por Extenso [RF001] */}
        <GreetingSection greeting={greeting} dateExtenso={dateExtenso} />

        {/* Card Progresso de Hoje [RF001] */}
        <ProgressCard
          completedCount={progress.completedCount}
          totalCount={progress.totalCount}
          progressRatio={progress.progressRatio}
          isAllCompleted={progress.isAllCompleted}
        />

        {/* Mensagem de Erro Discreta (caso ocorra) */}
        {errorMessage && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* Lista Unificada do Dia ou Estado Vazio */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={styles.loadingText}>Carregando sua rotina...</Text>
          </View>
        ) : dailyItems.length === 0 ? (
          <EmptyRoutineState onPressCreate={handlePressAdd} />
        ) : (
          <View style={styles.listContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Tarefas e Hábitos</Text>
              <Text style={styles.sectionBadge}>
                {dailyItems.length} {dailyItems.length === 1 ? 'item' : 'itens'}
              </Text>
            </View>

            {dailyItems.map((item) => (
              <RoutineItemCard
                key={item.id}
                item={item}
                isCompleted={completedIds.has(item.id)}
                onToggle={toggleItem}
                onPressDetails={handlePressDetails}
                onPressEdit={handlePressEdit}
              />
            ))}
          </View>
        )}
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
      paddingBottom: 40,
    },
    loadingContainer: {
      paddingVertical: 48,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    loadingText: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    errorContainer: {
      backgroundColor: colors.backgroundSelected,
      borderColor: colors.danger,
      borderWidth: 1,
      borderRadius: 10,
      marginHorizontal: 20,
      marginBottom: 16,
      padding: 12,
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      fontWeight: '500',
    },
    listContainer: {
      marginTop: 4,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    sectionBadge: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
  });
