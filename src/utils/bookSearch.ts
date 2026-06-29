import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';
import { collectBookSearchResults } from './collectBookSearch';
import { extractSearchQueriesFromCover } from './coverOcr';
import { diversifyByPublisher } from './diversifyPublishers';
import { searchBooksByIsbn } from './searchByIsbn';

export type { BookSearchResult } from '../types/bookSearch';
export { BOOK_SEARCH_LIMIT } from '../types/bookSearch';
export { searchBooksByIsbn } from './searchByIsbn';

function finalizeResults(raw: BookSearchResult[]): BookSearchResult[] {
  return diversifyByPublisher(raw, BOOK_SEARCH_LIMIT);
}

/**
 * 한국어 검색 상위 결과에서 출판사가 다른 책 최대 5권.
 * 네이버·알라딘 API 키가 필요합니다 (.env 참고).
 */
export async function searchBooks(query: string): Promise<BookSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const raw = await collectBookSearchResults(trimmed);
  return finalizeResults(raw);
}

/** 표지 사진 OCR 후 제목으로 검색 */
export async function searchBooksByCoverImage(
  localCoverUri: string,
): Promise<BookSearchResult[]> {
  const queries = await extractSearchQueriesFromCover(localCoverUri);
  if (queries.length === 0) {
    return [];
  }

  for (const query of queries) {
    const results = await searchBooks(query);
    if (results.length > 0) {
      return results.map((item) => ({ ...item, localCoverUri }));
    }
  }

  return [];
}

/** @deprecated use searchBooks */
export const searchBookCovers = searchBooks;
