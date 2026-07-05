import '../global.css';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import SplashScreenComponent, { SplashContent } from '@/src/components/SplashScreen';
import FeedbackButton from '@/src/components/FeedbackButton';
import { ToastProvider } from '@/src/components/Toast';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { COLORS } from '@/src/themes/rn-tokens';

export { ErrorBoundary } from 'expo-router';

function NavigationGate() {
  const { onboarded, ready } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready || onboarded === null) return;

    const inOnboarding = segments[0] === 'onboarding';

    if (!onboarded && !inOnboarding) {
      router.replace('/onboarding');
    } else if (onboarded && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [onboarded, ready, router, segments]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.bgDark } }}>
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="analysis/[id]"
          options={{ presentation: 'card', animation: 'slide_from_right' }}
        />
      </Stack>
      <FeedbackButton />
    </>
  );
}

function RootContent() {
  const { ready } = useApp();

  if (!ready) {
    return (
      <View style={loading.root}>
        <SplashContent subtitle="Cives lädt…" />
      </View>
    );
  }

  return <NavigationGate />;
}

export default function RootLayout() {
  const [splashDone, setSplashDone] = useState(false);

  // Atrium pattern: splash is the ONLY root view first — no providers, no expo-splash API
  if (!splashDone) {
    return (
      <SafeAreaProvider>
        <View style={loading.root}>
          <SplashScreenComponent onComplete={() => setSplashDone(true)} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <AppProvider>
          <RootContent />
        </AppProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}

const loading = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
});
