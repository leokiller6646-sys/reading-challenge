import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export async function initializeAds(): Promise<void> {
  if (Platform.OS === 'web' || isExpoGo) {
    return;
  }

  try {
    const { default: mobileAds } = await import('react-native-google-mobile-ads');
    await mobileAds().initialize();
    const { preloadInterstitialAd } = await import('./interstitialAd');
    await preloadInterstitialAd();
  } catch {
    // ignore when native module is unavailable
  }
}
