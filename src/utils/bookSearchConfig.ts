import type { BookSearchResult } from '../types/bookSearch';

function normalizePublisher(publisher?: string): string | undefined {
  if (!publisher?.trim()) {
    return undefined;
  }

  return publisher
    .trim()
    .toLowerCase()
    .replace(/\(주\)/g, '')
    .replace(/주식회사/g, '')
    .replace(/\s+/g, '');
}

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function dedupeBookSearchResults(results: BookSearchResult[]): BookSearchResult[] {
  const seen = new Set<string>();
  const deduped: BookSearchResult[] = [];

  for (const book of results) {
    const key = `${normalizeTitle(book.title)}|${normalizePublisher(book.publisher) ?? ''}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    deduped.push(book);
  }

  return deduped;
}

export function isBookSearchConfigured(): boolean {
  return Boolean(
    (process.env.EXPO_PUBLIC_NAVER_CLIENT_ID && process.env.EXPO_PUBLIC_NAVER_CLIENT_SECRET) ||
      process.env.EXPO_PUBLIC_ALADIN_TTB_KEY ||
      process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY,
  );
}
