import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';

import { palette, type ThemeMode } from '../theme/colors';
import { useAuth } from './AuthContext';
import { fetchUserLibrary, saveUserLibrary } from '../services/cloudSync';
import { showInterstitialAfterCompletion } from '../services/interstitialAd';
import { loadBooks, loadSettings, saveBooks, saveSettings, clearLocalLibraryData, defaultSettings } from '../storage';
import type { AppSettings, Book, BookInput, LibraryFilter, SortOrder } from '../types';
import { normalizeBooks, normalizeSettings } from '../utils/normalize';
import {
  deleteBookCoverFile,
  getBookCoverUri,
  persistBookCover,
} from '../utils/bookCover';

interface AppContextValue {
  ready: boolean;
  books: Book[];
  settings: AppSettings;
  sortOrder: SortOrder;
  libraryFilter: LibraryFilter;
  colors: (typeof palette)[ThemeMode];
  themeMode: ThemeMode;
  yearBooks: Book[];
  readingBooks: Book[];
  finishedCount: number;
  setSortOrder: (order: SortOrder) => void;
  setLibraryFilter: (filter: LibraryFilter) => void;
  completeOnboarding: (yearGoal: number) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  resetLocalLibrary: () => Promise<void>;
  addBook: (input: BookInput) => Promise<void>;
  updateBook: (id: string, input: BookInput) => Promise<void>;
  markBookFinished: (id: string, finishedAt: string, rating?: number) => Promise<void>;
  updateBookImpression: (id: string, impression: string) => Promise<void>;
  updateBookRating: (id: string, rating: number | undefined) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  getBook: (id: string) => Book | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isFinishedInYear(book: Book, year: number) {
  if (book.status !== 'finished' || !book.finishedAt) {
    return false;
  }
  return new Date(book.finishedAt).getFullYear() === year;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const { user, configured: authConfigured } = useAuth();
  const [ready, setReady] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('recent');
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>('all');
  const isCloudSyncingRef = useRef(false);
  const cloudSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedUidRef = useRef<string | null>(null);
  const booksRef = useRef<Book[]>([]);
  const settingsRef = useRef<AppSettings | null>(null);

  useEffect(() => {
    booksRef.current = books;
  }, [books]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const [storedBooks, storedSettings] = await Promise.all([loadBooks(), loadSettings()]);
      if (!active) {
        return;
      }
      setBooks(normalizeBooks(storedBooks));
      setSettings(storedSettings);
      setReady(true);
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const themeMode: ThemeMode =
    settings?.theme === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : settings?.theme ?? 'light';

  const colors = palette[themeMode];
  const year = settings?.year ?? new Date().getFullYear();

  const yearBooks = useMemo(
    () => books.filter((book) => isFinishedInYear(book, year)),
    [books, year],
  );

  const readingBooks = useMemo(
    () => books.filter((book) => book.status === 'reading'),
    [books],
  );

  const finishedCount = yearBooks.length;

  const scheduleCloudSync = useCallback(
    (nextBooks: Book[], nextSettings: AppSettings) => {
      if (!user || !authConfigured || isCloudSyncingRef.current) {
        return;
      }

      if (cloudSyncTimerRef.current) {
        clearTimeout(cloudSyncTimerRef.current);
      }

      cloudSyncTimerRef.current = setTimeout(() => {
        saveUserLibrary(user.uid, nextBooks, nextSettings).catch(() => undefined);
      }, 800);
    },
    [authConfigured, user],
  );

  useEffect(() => {
    if (!user || !authConfigured || !ready || !settings) {
      if (!user) {
        lastSyncedUidRef.current = null;
      }
      return;
    }

    if (lastSyncedUidRef.current === user.uid) {
      return;
    }

    let active = true;

    async function syncFromCloud() {
      isCloudSyncingRef.current = true;
      try {
        const cloud = await fetchUserLibrary(user.uid);
        if (!active) {
          return;
        }

        if (cloud) {
          const normalizedBooks = normalizeBooks(cloud.books);
          const normalizedSettings = normalizeSettings(cloud.settings);
          setBooks(normalizedBooks);
          setSettings(normalizedSettings);
          await Promise.all([saveBooks(normalizedBooks), saveSettings(normalizedSettings)]);
        } else {
          await saveUserLibrary(user.uid, booksRef.current, settingsRef.current ?? settings);
        }

        lastSyncedUidRef.current = user.uid;
      } catch {
        // keep local data if cloud sync fails
      } finally {
        isCloudSyncingRef.current = false;
      }
    }

    syncFromCloud();

    return () => {
      active = false;
    };
  }, [authConfigured, ready, settings, user]);

  const persistBooks = useCallback(
    async (nextBooks: Book[]) => {
      const normalized = normalizeBooks(nextBooks);
      setBooks(normalized);
      await saveBooks(normalized);
      if (settingsRef.current) {
        scheduleCloudSync(normalized, settingsRef.current);
      }
    },
    [scheduleCloudSync],
  );

  const persistSettings = useCallback(
    async (nextSettings: AppSettings) => {
      const normalized = normalizeSettings(nextSettings);
      setSettings(normalized);
      await saveSettings(normalized);
      scheduleCloudSync(booksRef.current, normalized);
    },
    [scheduleCloudSync],
  );

  const completeOnboarding = useCallback(
    async (yearGoal: number) => {
      if (!settings) {
        return;
      }
      await persistSettings({
        ...settings,
        yearGoal,
        year: new Date().getFullYear(),
        onboardingComplete: true,
      });
    },
    [persistSettings, settings],
  );

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      if (!settings) {
        return;
      }
      await persistSettings({ ...settings, ...patch });
    },
    [persistSettings, settings],
  );

  const resetLocalLibrary = useCallback(async () => {
    await clearLocalLibraryData();
    setBooks([]);
    await persistSettings(defaultSettings());
  }, [persistSettings]);

  const addBook = useCallback(
    async (input: BookInput) => {
      const now = new Date().toISOString();
      const id = createId();
      const remoteCoverUrl = getBookCoverUri({
        coverUrl: input.coverUrl,
        coverId: input.coverId,
      });
      const coverUrl = await persistBookCover(remoteCoverUrl, id);
      const book: Book = {
        id,
        title: input.title.trim(),
        author: input.author?.trim() || undefined,
        publisher: input.publisher?.trim() || undefined,
        status: input.status,
        startedAt: input.startedAt?.slice(0, 10),
        finishedAt:
          input.status === 'finished' ? input.finishedAt?.slice(0, 10) : undefined,
        coverUrl,
        coverId: input.coverId,
        rating: input.rating,
        review: input.review?.trim() || undefined,
        impression: input.impression?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };
      await persistBooks([book, ...books]);
      if (input.status === 'finished') {
        await showInterstitialAfterCompletion();
      }
    },
    [books, persistBooks],
  );

  const updateBook = useCallback(
    async (id: string, input: BookInput) => {
      const existing = books.find((book) => book.id === id);
      const hasCover = Boolean(input.coverId || input.coverUrl);

      let coverUrl = existing?.coverUrl;
      let coverId = existing?.coverId;

      if (!hasCover) {
        if (existing?.coverUrl) {
          await deleteBookCoverFile(existing);
        }
        coverUrl = undefined;
        coverId = undefined;
      } else {
        const nextCoverId = input.coverId ?? existing?.coverId;
        const coverChanged =
          nextCoverId !== existing?.coverId ||
          (input.coverUrl !== undefined && input.coverUrl !== existing?.coverUrl);

        if (coverChanged) {
          const remoteCoverUrl = getBookCoverUri({
            coverUrl: input.coverUrl,
            coverId: nextCoverId,
          });
          if (existing?.coverUrl) {
            await deleteBookCoverFile(existing);
          }
          coverUrl = remoteCoverUrl ? await persistBookCover(remoteCoverUrl, id) : undefined;
          coverId = nextCoverId;
        }
      }

      const wasReading = existing?.status !== 'finished';

      const nextBooks = books.map((book) =>
        book.id === id
          ? {
              ...book,
              title: input.title.trim(),
              author: input.author?.trim() || undefined,
              publisher: input.publisher?.trim() || undefined,
              status: input.status,
              startedAt: input.startedAt?.slice(0, 10),
              finishedAt:
                input.status === 'finished' ? input.finishedAt?.slice(0, 10) : undefined,
              coverUrl,
              coverId,
              rating: input.rating,
              review: input.review?.trim() || undefined,
              impression: input.impression?.trim() || undefined,
              updatedAt: new Date().toISOString(),
            }
          : book,
      );
      await persistBooks(nextBooks);
      if (wasReading && input.status === 'finished') {
        await showInterstitialAfterCompletion();
      }
    },
    [books, persistBooks],
  );

  const markBookFinished = useCallback(
    async (id: string, finishedAt: string, rating?: number) => {
      const existing = books.find((book) => book.id === id);
      const nextBooks = books.map((book) =>
        book.id === id
          ? {
              ...book,
              status: 'finished' as const,
              finishedAt: finishedAt.slice(0, 10),
              rating: rating && rating > 0 ? rating : book.rating,
              updatedAt: new Date().toISOString(),
            }
          : book,
      );
      await persistBooks(nextBooks);
      if (existing?.status === 'reading') {
        await showInterstitialAfterCompletion();
      }
    },
    [books, persistBooks],
  );

  const updateBookImpression = useCallback(
    async (id: string, impression: string) => {
      const nextBooks = books.map((book) =>
        book.id === id
          ? {
              ...book,
              impression: impression.trim() || undefined,
              updatedAt: new Date().toISOString(),
            }
          : book,
      );
      await persistBooks(nextBooks);
    },
    [books, persistBooks],
  );

  const updateBookRating = useCallback(
    async (id: string, rating: number | undefined) => {
      const nextBooks = books.map((book) =>
        book.id === id
          ? { ...book, rating: rating ?? undefined, updatedAt: new Date().toISOString() }
          : book,
      );
      await persistBooks(nextBooks);
    },
    [books, persistBooks],
  );

  const deleteBook = useCallback(
    async (id: string) => {
      const target = books.find((book) => book.id === id);
      if (target?.coverUrl) {
        await deleteBookCoverFile(target);
      }
      await persistBooks(books.filter((book) => book.id !== id));
    },
    [books, persistBooks],
  );

  const getBook = useCallback((id: string) => books.find((book) => book.id === id), [books]);

  const value = useMemo<AppContextValue | null>(() => {
    if (!settings) {
      return null;
    }

    return {
      ready,
      books,
      settings,
      sortOrder,
      libraryFilter,
      colors,
      themeMode,
      yearBooks,
      readingBooks,
      finishedCount,
      setSortOrder,
      setLibraryFilter,
      completeOnboarding,
      updateSettings,
      resetLocalLibrary,
      addBook,
      updateBook,
      markBookFinished,
      updateBookImpression,
      updateBookRating,
      deleteBook,
      getBook,
    };
  }, [
    ready,
    books,
    settings,
    sortOrder,
    libraryFilter,
    colors,
    themeMode,
    yearBooks,
    readingBooks,
    finishedCount,
    completeOnboarding,
    updateSettings,
    resetLocalLibrary,
    addBook,
    updateBook,
    markBookFinished,
    updateBookImpression,
    updateBookRating,
    deleteBook,
    getBook,
  ]);

  if (!value) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2D5A3D" />
      </View>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export function sortBooks(books: Book[], order: SortOrder): Book[] {
  const copy = [...books];
  if (order === 'rating') {
    return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  }
  return copy.sort((a, b) => {
    const dateA = a.status === 'reading' ? a.startedAt ?? a.updatedAt : a.finishedAt ?? a.updatedAt;
    const dateB = b.status === 'reading' ? b.startedAt ?? b.updatedAt : b.finishedAt ?? b.updatedAt;
    return new Date(dateB).getTime() - new Date(dateA).getTime();
  });
}

export function filterBooksByQuery(books: Book[], query: string): Book[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) {
    return books;
  }
  return books.filter(
    (book) =>
      book.title.toLowerCase().includes(keyword) ||
      (book.author?.toLowerCase().includes(keyword) ?? false) ||
      (book.publisher?.toLowerCase().includes(keyword) ?? false),
  );
}

export function getMonthlyCounts(books: Book[], year: number): number[] {
  const counts = Array.from({ length: 12 }, () => 0);
  books.forEach((book) => {
    if (book.status !== 'finished' || !book.finishedAt) {
      return;
    }
    const date = new Date(book.finishedAt);
    if (date.getFullYear() === year) {
      counts[date.getMonth()] += 1;
    }
  });
  return counts;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

export function formatMonthLabel(monthIndex: number): string {
  return `${monthIndex + 1}월`;
}
