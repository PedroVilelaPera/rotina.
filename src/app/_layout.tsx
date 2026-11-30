import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import * as Notifications from 'expo-notifications';
import {
  DarkTheme,
  DefaultTheme,
  type Href,
  Stack,
  ThemeProvider,
  useRouter,
  useSegments,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors } from '../constants/theme';
import { AlertProvider } from '../contexts/alert-context';
import { AuthProvider } from '../contexts/auth-context';
import { AppThemeProvider } from '../contexts/theme-context';
import { useAuth } from '../hooks/use-auth';
import { setReminderSyncHandler } from '../hooks/use-reminder-sync';
import { useTheme, useThemeSettings } from '../hooks/use-theme';
import { useSyncQueue } from '../hooks/use-sync-queue';
import { configureNotifications } from '../services/notifications/configure';
import {
  cancelAllReminders,
  cancelHabitReminder,
  scheduleHabitReminder,
} from '../services/notifications/schedule-habit-reminder';

setReminderSyncHandler({
  scheduleHabitReminder,
  cancelHabitReminder,
  cancelAllReminders,
});

void SplashScreen.preventAutoHideAsync();

// Aplica imediatamente no nível da janela nativa do SO antes de qualquer ciclo de renderização
void SystemUI.setBackgroundColorAsync(Colors.background);

function RootNavigator() {
  const { user, loading, isFirebaseConfigured } = useAuth();
  const colors = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useSyncQueue();

  useEffect(() => {
    if (!isFirebaseConfigured || loading) {
      return;
    }

    const inLoginRoute = (segments[0] as string) === "login";
    if (!user && !inLoginRoute) {
      router.replace("/login" as Href);
    } else if (user && inLoginRoute) {
      router.replace("/(tabs)");
    }
  }, [isFirebaseConfigured, loading, user, segments, router]);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    void configureNotifications();

    function openNotificationTarget(
      response: Notifications.NotificationResponse,
    ) {
      const itemId = response.notification.request.content.data?.itemId;

      if (typeof itemId === "string") {
        router.push({
          pathname: "/item-details",
          params: { id: itemId },
        });
      } else {
        router.push("/");
      }

      void Notifications.clearLastNotificationResponseAsync();
    }

    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse) {
      openNotificationTarget(lastResponse);
    }

    const subscription = Notifications.addNotificationResponseReceivedListener(
      openNotificationTarget,
    );
    return () => subscription.remove();
  }, [router]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_bottom',
      }}>
      <Stack.Screen
        name="(tabs)"
        options={{
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <Stack.Screen
        name="login"
        options={{
          animation: 'fade',
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <Stack.Screen
        name="item-form"
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <Stack.Screen
        name="item-details"
        options={{
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </Stack>
  );
}

function RootLayoutContent() {
  const { colors, resolvedTheme, isDark } = useThemeSettings();

  const navigationTheme = useMemo(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      dark: isDark,
      colors: {
        ...baseTheme.colors,
        background: colors.background,
        card: colors.backgroundElement,
        border: colors.border,
        text: colors.text,
        primary: colors.accent,
        notification: colors.accent,
      },
    };
  }, [colors, isDark]);

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <AuthProvider>
        <ThemeProvider value={navigationTheme}>
          <AlertProvider>
            <RootNavigator />
          </AlertProvider>
        </ThemeProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppThemeProvider>
      <RootLayoutContent />
    </AppThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
