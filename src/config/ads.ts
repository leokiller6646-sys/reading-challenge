import { Platform } from 'react-native';

const TEST_BANNER_ANDROID = 'ca-app-pub-3940256099942544/6300978111';
const TEST_BANNER_IOS = 'ca-app-pub-3940256099942544/2934735716';
const TEST_INTERSTITIAL_ANDROID = 'ca-app-pub-3940256099942544/1033173712';
const TEST_INTERSTITIAL_IOS = 'ca-app-pub-3940256099942544/4411468910';

export const admobAppIds = {
  android: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713',
  ios: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511',
};

function resolveAdUnitId(testId: string, productionId: string | undefined): string | null {
  if (__DEV__) {
    return testId;
  }

  if (!productionId) {
    return null;
  }

  return productionId;
}

export function getBannerAdUnitId(): string | null {
  if (Platform.OS === 'ios') {
    return resolveAdUnitId(TEST_BANNER_IOS, process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID);
  }

  return resolveAdUnitId(TEST_BANNER_ANDROID, process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID);
}

export function getInterstitialAdUnitId(): string | null {
  if (Platform.OS === 'ios') {
    return resolveAdUnitId(
      TEST_INTERSTITIAL_IOS,
      process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_ID,
    );
  }

  return resolveAdUnitId(
    TEST_INTERSTITIAL_ANDROID,
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_ID,
  );
}

export function areProductionAdsConfigured(): boolean {
  if (__DEV__) {
    return true;
  }

  if (Platform.OS === 'ios') {
    return Boolean(
      process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID &&
        process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_ID,
    );
  }

  return Boolean(
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID &&
      process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_ID,
  );
}
