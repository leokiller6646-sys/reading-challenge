import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

import type { Book } from '../types';

export function getCoverUrlFromId(coverId: number, size: 'M' | 'L' = 'L'): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function getBookCoverUri(book: Pick<Book, 'coverUrl' | 'coverId'>): string | undefined {
  if (book.coverUrl) {
    return book.coverUrl;
  }
  if (book.coverId) {
    return getCoverUrlFromId(book.coverId);
  }
  return undefined;
}

export async function persistBookCover(
  coverUrl: string | undefined,
  bookId: string,
): Promise<string | undefined> {
  if (!coverUrl) {
    return undefined;
  }

  if (coverUrl.startsWith('file://')) {
    return coverUrl;
  }

  if (Platform.OS === 'web') {
    return coverUrl;
  }

  try {
    const dir = `${FileSystem.documentDirectory}covers`;
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    const localUri = `${dir}/${bookId}.jpg`;
    const downloaded = await FileSystem.downloadAsync(coverUrl, localUri);
    return downloaded.uri;
  } catch {
    return coverUrl;
  }
}

export async function deleteBookCoverFile(book: Pick<Book, 'coverUrl'>): Promise<void> {
  if (Platform.OS === 'web' || !book.coverUrl?.startsWith('file://')) {
    return;
  }

  try {
    await FileSystem.deleteAsync(book.coverUrl, { idempotent: true });
  } catch {
    // ignore cleanup errors
  }
}
