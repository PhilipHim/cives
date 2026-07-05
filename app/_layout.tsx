import '../global.css';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import SplashScreenComponent, { CrimsonGlow } from '@/src/components/SplashScreen';
import FeedbackButton from '@/src/components/FeedbackButton';
import { ToastProvider } from '@/src/components/Toast';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { COLORS } from '@/src/themes/rn-tokens';

ExpoSplashScreen.preventAutoHideAsync().catch(() => undefined);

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

function LoadingScreen({ label }: { label: string }) {
  return (
    <View style={loading.root}>
      <CrimsonGlow />
      <View style={loading.center}>
        <Text style={loading.text}>{label}</Text>
      </View>
    </View>
  );
}

function RootContent() {
  const { ready } = useApp();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    if (splashDone && ready) {
      ExpoSplashScreen.hideAsync().catch(() => undefined);
    }
  }, [splashDone, ready]);

  if (!splashDone) {
    return <SplashScreenComponent onComplete={() => setSplashDone(true)} />;
  }

  if (!ready) {
    return <LoadingScreen label="Cives lädt…" />;
  }

  return <NavigationGate />;
}

export default function RootLayout() {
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: COLORS.mutedDark,
    fontSize: 14,
    fontWeight: '600',
  },
});
