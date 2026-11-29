import React, { useMemo } from 'react';
import { Tabs } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

import { createStyles } from './styles';

export default function AppTabs() {
  const colors = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: styles.tabBar,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Rotina' }} />
      <Tabs.Screen name="conquistas" options={{ title: 'Conquistas' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
