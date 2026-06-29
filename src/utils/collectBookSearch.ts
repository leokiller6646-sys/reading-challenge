import type { BookSearchResult } from '../types/bookSearch';
import { dedupeBookSearchResults, isBookSearchConfigured } from './bookSearchConfig';
import { BOOK_SEARCH_FETCH_LIMIT } from './diversifyPublishers';
import { searchGoogleBooks } from './googleBooks';
import { isNaverBookSearchConfigured, searchNaverBooks } from './naverBooks';
import { isAladinConfigured, searchAladinBooks } from './aladinBooks';
import { searchOpenLibrary } from './openLibrary';

export async function collectBookSearchResults(query: string): Promise<BookSearchResult[]> {
  const merged: BookSearchResult[] = [];

  if (isNaverBookSearchConfigured()) {
    try {
      merged.push(...(await searchNaverBooks(query, BOOK_SEARCH_FETCH_LIMIT)));
    } catch {
      // try other sources
    }
  }

  if (merged.length === 0 && isAladinConfigured()) {
    try {
      merged.push(...(await searchAladinBooks(query, BOOK_SEARCH_FETCH_LIMIT)));
    } catch {
      // try other sources
    }
  }

  if (merged.length === 0 && process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY) {
    try {
      merged.push(...(await searchGoogleBooks(query, BOOK_SEARCH_FETCH_LIMIT)));
    } catch {
      // try other sources
    }
  }

  if (merged.length === 0 && !isBookSearchConfigured()) {
    try {
      merged.push(...(await searchOpenLibrary(query, BOOK_SEARCH_FETCH_LIMIT)));
    } catch {
      // ignore
    }
  }

  return dedupeBookSearchResults(merged);
}
