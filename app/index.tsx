import { Redirect } from 'expo-router';

import { LoadingScreen } from '../src/components/Screen';
import { useApp } from '../src/context/AppContext';

export default function Index() {
  const { ready, settings } = useApp();

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!settings.onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
