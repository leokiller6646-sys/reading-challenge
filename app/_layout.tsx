import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProvider, useApp } from '../src/context/AppContext';
import { AuthProvider } from '../src/context/AuthContext';
import { PremiumProvider } from '../src/context/PremiumContext';
import { TabNavProvider } from '../src/context/TabNavContext';
import { initializeAds } from '../src/services/ads';

function RootNavigator() {
  const { themeMode } = useApp();

  return (
    <>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="book-form"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="book-detail"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="privacy"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initializeAds().catch(() => undefined);
  }, []);

  return (
    <AuthProvider>
      <AppProvider>
        <PremiumProvider>
          <TabNavProvider>
            <RootNavigator />
          </TabNavProvider>
        </PremiumProvider>
      </AppProvider>
    </AuthProvider>
  );
}
