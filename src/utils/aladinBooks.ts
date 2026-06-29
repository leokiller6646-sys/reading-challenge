import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';

interface AladinItem {
  title?: string;
  author?: string;
  publisher?: string;
  pubDate?: string;
  cover?: string;
}

function parseAladinAuthor(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  return raw.split('(')[0]?.trim() || undefined;
}

function parsePublishYear(pubDate?: string): number | undefined {
  if (!pubDate || pubDate.length < 4) {
    return undefined;
  }
  const year = Number(pubDate.slice(0, 4));
  return Number.isFinite(year) ? year : undefined;
}

function normalizeCoverUrl(url?: string): string | undefined {
  if (!url?.trim()) {
    return undefined;
  }
  return url.replace(/^http:\/\//i, 'https://');
}

function parseAladinPayload(text: string): { item?: AladinItem[] } | null {
  const jsonStart = text.indexOf('{');
  const jsonEnd = text.lastIndexOf('}');
  if (jsonStart === -1 || jsonEnd === -1) {
    return null;
  }

  try {
    return JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as { item?: AladinItem[] };
  } catch {
    return null;
  }
}

export function isAladinConfigured(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_ALADIN_TTB_KEY);
}

function mapAladinItem(item: AladinItem): BookSearchResult | null {
  const title = item.title?.trim() ?? '';
  if (!title) {
    return null;
  }

  return {
    title,
    author: parseAladinAuthor(item.author),
    publisher: item.publisher?.trim() || undefined,
    publishYear: parsePublishYear(item.pubDate),
    coverUrl: normalizeCoverUrl(item.cover),
  };
}

export async function lookupAladinBookByIsbn(isbn: string): Promise<BookSearchResult | null> {
  const ttbKey = process.env.EXPO_PUBLIC_ALADIN_TTB_KEY;
  if (!ttbKey) {
    return null;
  }

  const params = new URLSearchParams({
    ttbkey: ttbKey,
    itemIdType: 'ISBN',
    ItemId: isbn,
    output: 'js',
    Version: '20131101',
    Cover: 'Big',
  });

  const response = await fetch(`https://www.aladin.co.kr/ttb/api/ItemLookUp.aspx?${params}`);
  if (!response.ok) {
    throw new Error('알라딘 ISBN 조회에 실패했어요.');
  }

  const payload = parseAladinPayload(await response.text());
  const items = payload?.item;
  if (!items) {
    return null;
  }

  const item = Array.isArray(items) ? items[0] : items;
  const mapped = item ? mapAladinItem(item) : null;
  return mapped ? { ...mapped, isbn } : null;
}

export async function searchAladinBooks(
  query: string,
  limit = BOOK_SEARCH_LIMIT,
): Promise<BookSearchResult[]> {
  const ttbKey = process.env.EXPO_PUBLIC_ALADIN_TTB_KEY;
  if (!ttbKey) {
    return [];
  }

  const params = new URLSearchParams({
    ttbkey: ttbKey,
    Query: query,
    QueryType: 'Title',
    MaxResults: String(Math.min(limit, 50)),
    start: '1',
    SearchTarget: 'Book',
    output: 'js',
    Version: '20131101',
    Cover: 'Big',
  });

  const response = await fetch(`https://www.aladin.co.kr/ttb/api/ItemSearch.aspx?${params}`);
  if (!response.ok) {
    throw new Error('알라딘 책 검색에 실패했어요.');
  }

  const payload = parseAladinPayload(await response.text());
  const items = payload?.item;
  if (!items) {
    return [];
  }

  const list = Array.isArray(items) ? items : [items];
  return list
    .map((item) => mapAladinItem(item))
    .filter((item): item is BookSearchResult => item !== null);
}
