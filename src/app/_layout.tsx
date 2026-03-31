import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SplashScreen from './splash';
import Onboarding from './onboarding';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const ONBOARDING_KEY = 'shelfy_onboarding_done';

type AppPhase = 'splash' | 'onboarding' | 'app';

function RootNavigator() {
  const { hydrated, hydrate, isAuthenticated, userRole } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const [phase, setPhase] = useState<AppPhase>('splash');

  // Kick off auth hydration immediately
  useEffect(() => { hydrate(); }, []);

  const handleSplashDone = async () => {
    // Wait for auth state to be loaded from storage before deciding phase.
    // hydrate() is already running; poll until it resolves (usually <50ms).
    await waitForHydration();

    const { isAuthenticated: authed } = useAuthStore.getState();

    if (authed) {
      // Already logged in — skip onboarding entirely, go straight to app
      setPhase('app');
      return;
    }

    // Not logged in — show onboarding only on first launch
    const done = await AsyncStorage.getItem(ONBOARDING_KEY).catch(() => null);
    setPhase(done ? 'app' : 'onboarding');
  };

  const handleOnboardingDone = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, '1').catch(() => {});
    setPhase('app');
  };

  // Route guard — runs whenever auth state or phase changes
  useEffect(() => {
    if (phase !== 'app' || !hydrated) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace(userRole === 'seller' ? '/(seller)' : '/(user)');
    }
  }, [phase, hydrated, isAuthenticated, userRole]);

  if (phase === 'splash') return <SplashScreen onDone={handleSplashDone} />;
  if (phase === 'onboarding') return <Onboarding onDone={handleOnboardingDone} />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(seller)" />
      <Stack.Screen name="(user)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

/** Waits until the auth store has finished reading from AsyncStorage. */
function waitForHydration(): Promise<void> {
  return new Promise(resolve => {
    if (useAuthStore.getState().hydrated) {
      resolve();
      return;
    }
    const unsub = useAuthStore.subscribe(state => {
      if (state.hydrated) {
        unsub();
        resolve();
      }
    });
    // Safety timeout — resolve after 2s regardless
    setTimeout(resolve, 2000);
  });
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <RootNavigator />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
