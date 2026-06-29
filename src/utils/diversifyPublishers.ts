import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';

export const BOOK_SEARCH_FETCH_LIMIT = 30;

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

function resultIdentity(result: BookSearchResult): string {
  const publisher = normalizePublisher(result.publisher) ?? '';
  return `${result.title.trim()}|${result.author?.trim() ?? ''}|${publisher}`;
}

function countUniquePublishers(results: BookSearchResult[]): number {
  const publishers = new Set<string>();
  for (const book of results) {
    const publisher = normalizePublisher(book.publisher);
    if (publisher) {
      publishers.add(publisher);
    }
  }
  return publishers.size;
}

function selectTopDistinctTitles(results: BookSearchResult[], limit: number): BookSearchResult[] {
  const selected: BookSearchResult[] = [];
  const seenTitles = new Set<string>();

  for (const book of results) {
    if (selected.length >= limit) {
      break;
    }

    const titleKey = book.title.trim().toLowerCase();
    if (seenTitles.has(titleKey)) {
      continue;
    }

    seenTitles.add(titleKey);
    selected.push(book);
  }

  return selected;
}

/**
 * 상위 검색 결과에서 출판사가 겹치지 않게 최대 limit권을 고릅니다.
 * 출판사 정보가 있는 결과 중 고유 출판사가 1곳뿐이면 1권만 반환합니다.
 */
export function diversifyByPublisher(
  ranked: BookSearchResult[],
  limit = BOOK_SEARCH_LIMIT,
): BookSearchResult[] {
  if (ranked.length === 0) {
    return [];
  }

  const uniquePublisherCount = countUniquePublishers(ranked);

  if (uniquePublisherCount === 1) {
    return [ranked[0]];
  }

  if (uniquePublisherCount === 0) {
    return selectTopDistinctTitles(ranked, limit);
  }

  const selected: BookSearchResult[] = [];
  const seenPublishers = new Set<string>();
  const seenIdentities = new Set<string>();

  for (const book of ranked) {
    if (selected.length >= limit) {
      break;
    }

    const identity = resultIdentity(book);
    if (seenIdentities.has(identity)) {
      continue;
    }

    const publisher = normalizePublisher(book.publisher);
    if (!publisher) {
      continue;
    }

    if (seenPublishers.has(publisher)) {
      continue;
    }

    seenPublishers.add(publisher);
    seenIdentities.add(identity);
    selected.push(book);
  }

  if (selected.length > 0) {
    return selected;
  }

  return selectTopDistinctTitles(ranked, limit);
}
