import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { PREMIUM_ENTITLEMENT_ID, PREMIUM_PRODUCT_ID } from '../config/premium';
import { getIsPremium, setIsPremium } from './premiumState';

const PREMIUM_CACHE_KEY = 'booklog:premium:active';
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

type PurchasesModule = typeof import('react-native-purchases');

let purchasesModule: PurchasesModule | null = null;
let configured = false;

function getApiKey(): string | undefined {
  if (Platform.OS === 'ios') return process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
  if (Platform.OS === 'android') return process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;
  return undefined;
}

export function isPremiumPurchasesAvailable(): boolean {
  return Platform.OS !== 'web' && !isExpoGo && Boolean(getApiKey());
}

async function getPurchases(): Promise<PurchasesModule | null> {
  if (!isPremiumPurchasesAvailable()) return null;
  if (!purchasesModule) {
    purchasesModule = await import('react-native-purchases');
  }
  return purchasesModule;
}

function applyPremiumFromCustomerInfo(
  customerInfo: import('react-native-purchases').CustomerInfo,
): boolean {
  const active =
    customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;
  setIsPremium(active);
  AsyncStorage.setItem(PREMIUM_CACHE_KEY, active ? '1' : '0').catch(() => undefined);
  return active;
}

export async function loadCachedPremiumStatus(): Promise<boolean> {
  const cached = await AsyncStorage.getItem(PREMIUM_CACHE_KEY);
  const active = cached === '1';
  setIsPremium(active);
  return active;
}

export async function initializePremium(): Promise<boolean> {
  await loadCachedPremiumStatus();

  const Purchases = await getPurchases();
  const apiKey = getApiKey();
  if (!Purchases || !apiKey) return getIsPremium();

  if (!configured) {
    Purchases.default.configure({ apiKey });
    configured = true;
  }

  try {
    const customerInfo = await Purchases.default.getCustomerInfo();
    return applyPremiumFromCustomerInfo(customerInfo);
  } catch {
    return getIsPremium();
  }
}

/** 월정액 구독 구매 */
export async function purchaseRemoveAds(): Promise<boolean> {
  const Purchases = await getPurchases();
  if (!Purchases) {
    throw new Error('인앱 결제는 앱 빌드에서만 이용할 수 있어요.');
  }

  const offerings = await Purchases.default.getOfferings();

  // monthly 패키지 우선 탐색, 없으면 상품 ID로 탐색, 최후에는 첫 번째 패키지 사용
  const pkg =
    offerings.current?.monthly ??
    offerings.current?.availablePackages.find(
      (p) => p.product.identifier === PREMIUM_PRODUCT_ID,
    ) ??
    offerings.current?.availablePackages[0];

  if (!pkg) {
    throw new Error('광고 제거 상품을 찾지 못했어요. 잠시 후 다시 시도해 주세요.');
  }

  const { customerInfo } = await Purchases.default.purchasePackage(pkg);
  return applyPremiumFromCustomerInfo(customerInfo);
}

export async function restorePremiumPurchases(): Promise<boolean> {
  const Purchases = await getPurchases();
  if (!Purchases) {
    throw new Error('구매 복원은 앱 빌드에서만 이용할 수 있어요.');
  }
  const customerInfo = await Purchases.default.restorePurchases();
  return applyPremiumFromCustomerInfo(customerInfo);
}

/** 스토어에서 실제 가격 문자열 가져오기 (없으면 null) */
export async function getStorePriceLabel(): Promise<string | null> {
  const Purchases = await getPurchases();
  if (!Purchases) return null;

  try {
    const offerings = await Purchases.default.getOfferings();
    const pkg =
      offerings.current?.monthly ??
      offerings.current?.availablePackages.find(
        (p) => p.product.identifier === PREMIUM_PRODUCT_ID,
      ) ??
      offerings.current?.availablePackages[0];

    return pkg?.product.priceString ?? null;
  } catch {
    return null;
  }
}
