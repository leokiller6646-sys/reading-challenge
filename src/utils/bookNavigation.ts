import type { Book } from '../types';

export function getBookDetailPath(book: Pick<Book, 'id'>) {
  return {
    pathname: '/book-detail' as const,
    params: { id: book.id },
  };
}
