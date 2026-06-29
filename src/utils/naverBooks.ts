import { Platform } from 'react-native';

import { isNaverBookSearchConfigured, naverClientId, naverClientSecret } from '../config/naver';
import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';

interface NaverBookItem {
  title?: string;
  author?: string;
  publisher?: string;
  pubdate?: string;
  image?: string;
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim();
}

function parseNaverAuthor(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  const primary = raw.split('|')[0]?.trim();
  if (!primary) {
    return undefined;
  }
  return primary.replace(/\s*\(.*$/, '').trim() || undefined;
}

function parsePublishYear(pubdate?: string): number | undefined {
  if (!pubdate || pubdate.length < 4) {
    return undefined;
  }
  const year = Number(pubdate.slice(0, 4));
  return Number.isFinite(year) ? year : undefined;
}

function normalizeCoverUrl(url?: string): string | undefined {
  if (!url || url.trim().length === 0) {
    return undefined;
  }
  return url.replace(/^http:\/\//i, 'https://');
}

function mapNaverItems(items: NaverBookItem[]): BookSearchResult[] {
  return items
    .map((item) => ({
      title: stripHtml(item.title ?? ''),
      author: parseNaverAuthor(item.author),
      publisher: item.publisher?.trim() || undefined,
      publishYear: parsePublishYear(item.pubdate),
      coverUrl: normalizeCoverUrl(item.image),
    }))
    .filter((item) => item.title.length > 0);
}

async function fetchNaverItems(query: string, limit: number): Promise<NaverBookItem[]> {
  const display = String(Math.min(limit, 100));

  if (Platform.OS === 'web') {
    const response = await fetch(
      `/api/naver-books?q=${encodeURIComponent(query)}&display=${display}`,
    );
    if (!response.ok) {
      throw new Error('네이버 책 검색에 실패했어요.');
    }
    const data = (await response.json()) as { items?: NaverBookItem[] };
    return data.items ?? [];
  }

  const params = new URLSearchParams({
    query,
    display,
    sort: 'sim',
  });

  const response = await fetch(`https://openapi.naver.com/v1/search/book.json?${params}`, {
    headers: {
      'X-Naver-Client-Id': naverClientId,
      'X-Naver-Client-Secret': naverClientSecret,
    },
  });

  if (!response.ok) {
    throw new Error('네이버 책 검색에 실패했어요.');
  }

  const data = (await response.json()) as { items?: NaverBookItem[] };
  return data.items ?? [];
}

export { isNaverBookSearchConfigured };

export async function searchNaverBooks(
  query: string,
  limit = BOOK_SEARCH_LIMIT,
): Promise<BookSearchResult[]> {
  if (!isNaverBookSearchConfigured()) {
    return [];
  }

  const items = await fetchNaverItems(query, limit);
  return mapNaverItems(items);
}
