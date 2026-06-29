import type { BookSearchResult } from '../types/bookSearch';
import { dedupeBookSearchResults } from './bookSearchConfig';
import { lookupAladinBookByIsbn, isAladinConfigured } from './aladinBooks';
import { lookupGoogleBookByIsbn } from './googleBooks';
import { normalizeIsbn } from './isbn';
import { isNaverBookSearchConfigured, searchNaverBooks } from './naverBooks';
import { lookupOpenLibraryByIsbn } from './openLibrary';

/** ISBN 바코드로 책 정보 조회 (한국 API 우선) */
export async function searchBooksByIsbn(rawIsbn: string): Promise<BookSearchResult[]> {
  const isbn = normalizeIsbn(rawIsbn);
  if (!isbn) {
    return [];
  }

  const results: BookSearchResult[] = [];

  if (isAladinConfigured()) {
    try {
      const aladin = await lookupAladinBookByIsbn(isbn);
      if (aladin) {
        results.push(aladin);
      }
    } catch {
      // try other sources
    }
  }

  if (results.length === 0 && isNaverBookSearchConfigured()) {
    try {
      const naver = await searchNaverBooks(isbn, 5);
      results.push(...naver.map((item) => ({ ...item, isbn })));
    } catch {
      // try other sources
    }
  }

  if (results.length === 0) {
    try {
      const google = await lookupGoogleBookByIsbn(isbn);
      if (google) {
        results.push(google);
      }
    } catch {
      // try other sources
    }
  }

  if (results.length === 0) {
    try {
      const openLibrary = await lookupOpenLibraryByIsbn(isbn);
      if (openLibrary) {
        results.push(openLibrary);
      }
    } catch {
      // ignore
    }
  }

  return dedupeBookSearchResults(results);
}
