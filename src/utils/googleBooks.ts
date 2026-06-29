import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';

interface GoogleBooksResponse {
  items?: Array<{
    volumeInfo?: {
      title?: string;
      authors?: string[];
      publisher?: string;
      publishedDate?: string;
      imageLinks?: {
        thumbnail?: string;
        smallThumbnail?: string;
      };
    };
  }>;
}

function parsePublishYear(publishedDate?: string): number | undefined {
  if (!publishedDate || publishedDate.length < 4) {
    return undefined;
  }
  const year = Number(publishedDate.slice(0, 4));
  return Number.isFinite(year) ? year : undefined;
}

function normalizeCoverUrl(url?: string): string | undefined {
  if (!url) {
    return undefined;
  }
  return url
    .replace(/^http:\/\//i, 'https://')
    .replace('&edge=curl', '')
    .replace('zoom=1', 'zoom=2');
}

function mapGoogleItems(data: GoogleBooksResponse, isbn?: string): BookSearchResult[] {
  return (data.items ?? [])
    .map((item) => {
      const info = item.volumeInfo;
      if (!info?.title) {
        return null;
      }

      const coverUrl = normalizeCoverUrl(info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail);

      return {
        title: info.title.trim(),
        author: info.authors?.[0]?.trim(),
        publisher: info.publisher?.trim(),
        publishYear: parsePublishYear(info.publishedDate),
        coverUrl,
        isbn,
      };
    })
    .filter((item): item is BookSearchResult => item !== null);
}

async function fetchGoogleBooks(params: URLSearchParams): Promise<BookSearchResult[]> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set('key', apiKey);
  }

  const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`);
  if (!response.ok) {
    throw new Error('Google Books 검색에 실패했어요.');
  }

  const data = (await response.json()) as GoogleBooksResponse;
  return mapGoogleItems(data);
}

export async function searchGoogleBooks(
  query: string,
  limit = BOOK_SEARCH_LIMIT,
): Promise<BookSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    maxResults: String(Math.min(limit, 40)),
    orderBy: 'relevance',
    printType: 'books',
    hl: 'ko',
  });

  return fetchGoogleBooks(params);
}

export async function lookupGoogleBookByIsbn(isbn: string): Promise<BookSearchResult | null> {
  const params = new URLSearchParams({
    q: `isbn:${isbn}`,
    maxResults: '1',
    printType: 'books',
    hl: 'ko',
  });

  const results = await fetchGoogleBooks(params);
  return results[0] ? { ...results[0], isbn } : null;
}
