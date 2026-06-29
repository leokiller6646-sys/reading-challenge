import AsyncStorage from '@react-native-async-storage/async-storage';

import { COVER_SCAN_FREE_DAILY, COVER_SCAN_PREMIUM_DAILY } from '../config/premium';
import { getIsPremium } from '../services/premiumState';

const KEY_PREFIX = 'booklog:cover_scan:';

function todayKey(): string {
  // YYYY-MM-DD (기기 로컬 시간 기준)
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${KEY_PREFIX}${y}-${m}-${day}`;
}

export interface CoverScanQuota {
  used: number;
  limit: number;
  remaining: number;
  isPremium: boolean;
}

/** 오늘 남은 표지 스캔 횟수를 반환 */
export async function getCoverScanQuota(): Promise<CoverScanQuota> {
  const isPremium = getIsPremium();
  const limit = isPremium ? COVER_SCAN_PREMIUM_DAILY : COVER_SCAN_FREE_DAILY;
  try {
    const raw = await AsyncStorage.getItem(todayKey());
    const used = raw ? parseInt(raw, 10) : 0;
    return { used, limit, remaining: Math.max(0, limit - used), isPremium };
  } catch {
    return { used: 0, limit, remaining: limit, isPremium };
  }
}

/**
 * 스캔 1회를 소비합니다.
 * @returns false면 한도 초과 → 스캔을 막아야 함
 */
export async function consumeCoverScan(): Promise<boolean> {
  const quota = await getCoverScanQuota();
  if (quota.remaining <= 0) return false;

  try {
    await AsyncStorage.setItem(todayKey(), String(quota.used + 1));
    // 어제 이전 키 정리 (과도한 키 축적 방지)
    void pruneOldKeys();
    return true;
  } catch {
    return false;
  }
}

async function pruneOldKeys() {
  try {
    const all = await AsyncStorage.getAllKeys();
    const today = todayKey();
    const old = all.filter((k) => k.startsWith(KEY_PREFIX) && k !== today);
    if (old.length > 0) await AsyncStorage.multiRemove(old);
  } catch {
    // silent
  }
}
