import type { AppSettings, Book } from '../types';

export function normalizeBooks(books: Book[]): Book[] {
  return books.map((book) => ({
    ...book,
    status: book.status ?? (book.finishedAt ? 'finished' : 'reading'),
    startedAt: book.startedAt?.slice(0, 10),
    finishedAt: book.finishedAt?.slice(0, 10),
    publisher: book.publisher?.trim() || undefined,
    coverUrl: book.coverUrl || undefined,
    coverId: book.coverId || undefined,
  }));
}

export function normalizeSettings(settings: AppSettings): AppSettings {
  return {
    yearGoal: settings.yearGoal ?? 24,
    year: settings.year ?? new Date().getFullYear(),
    theme: settings.theme ?? 'system',
    onboardingComplete: settings.onboardingComplete ?? false,
  };
}
