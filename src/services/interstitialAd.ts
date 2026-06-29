import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { getInterstitialAdUnitId } from '../config/ads';
import { getIsPremium } from './premiumState';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

type InterstitialModule = typeof import('react-native-google-mobile-ads');
type InterstitialAdInstance = ReturnType<InterstitialModule['InterstitialAd']['createForAdRequest']>;

let interstitialAd: InterstitialAdInstance | null = null;
let adModule: InterstitialModule | null = null;
let isLoaded = false;
let isLoading = false;

function canRunAds(): boolean {
  return Platform.OS !== 'web' && !isExpoGo;
}

async function getAdModule(): Promise<InterstitialModule> {
  if (!adModule) {
    adModule = await import('react-native-google-mobile-ads');
  }
  return adModule;
}

async function ensureInterstitial(): Promise<InterstitialAdInstance | null> {
  if (!canRunAds()) {
    return null;
  }

  const { AdEventType, InterstitialAd } = await getAdModule();
  const unitId = getInterstitialAdUnitId();

  if (!unitId) {
    return null;
  }

  if (!interstitialAd) {
    interstitialAd = InterstitialAd.createForAdRequest(unitId);

    interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
      isLoaded = true;
      isLoading = false;
    });

    interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
      isLoaded = false;
      isLoading = false;
      preloadInterstitialAd().catch(() => undefined);
    });

    interstitialAd.addAdEventListener(AdEventType.ERROR, () => {
      isLoaded = false;
      isLoading = false;
    });
  }

  return interstitialAd;
}

export async function preloadInterstitialAd(): Promise<void> {
  if (!canRunAds() || isLoaded || isLoading) {
    return;
  }

  try {
    const ad = await ensureInterstitial();
    if (!ad) {
      return;
    }
    isLoading = true;
    ad.load();
  } catch {
    isLoading = false;
  }
}

export async function showInterstitialAfterCompletion(): Promise<void> {
  if (getIsPremium() || !canRunAds()) {
    return;
  }

  try {
    const ad = await ensureInterstitial();
    if (!ad) {
      return;
    }

    if (!isLoaded) {
      if (!isLoading) {
        await preloadInterstitialAd();
      }
      if (!isLoaded) {
        return;
      }
    }

    const { AdEventType } = await getAdModule();

    await new Promise<void>((resolve) => {
      let settled = false;

      const finish = () => {
        if (settled) {
          return;
        }
        settled = true;
        unsubClosed();
        unsubError();
        resolve();
      };

      const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, finish);
      const unsubError = ad.addAdEventListener(AdEventType.ERROR, finish);

      ad.show().catch(finish);
    });
  } catch {
    // ignore when native module or ad inventory is unavailable
  }
}
