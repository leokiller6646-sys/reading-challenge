import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppSettings, Book } from '../types';

const BOOKS_KEY = 'gwongwon:books';
const SETTINGS_KEY = 'gwongwon:settings';
const PREMIUM_CACHE_KEY = 'gwongwon:premium:active';

export const defaultSettings = (): AppSettings => ({
  yearGoal: 24,
  year: new Date().getFullYear(),
  theme: 'system',
  onboardingComplete: false,
});

export async function loadBooks(): Promise<Book[]> {
  const raw = await AsyncStorage.getItem(BOOKS_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Book[];
  } catch {
    return [];
  }
}

export async function saveBooks(books: Book[]): Promise<void> {
  await AsyncStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

export async function loadSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) {
    return defaultSettings();
  }

  try {
    return { ...defaultSettings(), ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return defaultSettings();
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function clearLocalLibraryData(): Promise<void> {
  await AsyncStorage.multiRemove([BOOKS_KEY, SETTINGS_KEY]);
}

export async function clearAllLocalData(): Promise<void> {
  await AsyncStorage.multiRemove([BOOKS_KEY, SETTINGS_KEY, PREMIUM_CACHE_KEY]);
}
