import type { BookSearchResult } from '../types/bookSearch';
import { BOOK_SEARCH_LIMIT } from '../types/bookSearch';

interface OpenLibraryDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  publisher?: string[];
  first_publish_year?: number;
  publish_year?: number[];
}

export function buildCoverUrl(coverId: number): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
}

interface OpenLibraryIsbnData {
  title?: string;
  authors?: Array<{ name?: string }>;
  publishers?: Array<{ name?: string }>;
  publish_date?: string;
  covers?: number[];
}

export async function lookupOpenLibraryByIsbn(isbn: string): Promise<BookSearchResult | null> {
  const response = await fetch(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(isbn)}&format=json&jscmd=data`,
  );

  if (!response.ok) {
    throw new Error('Open Library ISBN 조회에 실패했어요.');
  }

  const data = (await response.json()) as Record<string, OpenLibraryIsbnData | undefined>;
  const entry = data[`ISBN:${isbn}`];
  if (!entry?.title) {
    return null;
  }

  const coverId = entry.covers?.[0];
  const publishYear = entry.publish_date ? Number(entry.publish_date.slice(0, 4)) : undefined;

  return {
    title: entry.title.trim(),
    author: entry.authors?.[0]?.name?.trim(),
    publisher: entry.publishers?.[0]?.name?.trim(),
    publishYear: Number.isFinite(publishYear) ? publishYear : undefined,
    coverId,
    coverUrl: coverId ? buildCoverUrl(coverId) : undefined,
    isbn,
  };
}

export async function searchOpenLibrary(
  query: string,
  limit = BOOK_SEARCH_LIMIT,
): Promise<BookSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const response = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=${limit}&fields=title,author_name,cover_i,publisher,first_publish_year,publish_year`,
  );

  if (!response.ok) {
    throw new Error('책 검색에 실패했어요.');
  }

  const data = (await response.json()) as { docs?: OpenLibraryDoc[] };
  return (data.docs ?? [])
    .filter((doc) => doc.title)
    .map((doc) => ({
      title: doc.title!,
      author: doc.author_name?.[0],
      publisher: doc.publisher?.[0],
      publishYear: doc.first_publish_year ?? doc.publish_year?.[0],
      coverId: doc.cover_i,
      coverUrl: doc.cover_i ? buildCoverUrl(doc.cover_i) : undefined,
    }));
}
