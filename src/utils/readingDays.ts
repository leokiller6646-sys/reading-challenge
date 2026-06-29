import type { Book } from '../types';
import { parseDateOnly, todayDateOnlyString } from './date';

function getReadingStartDate(book: Book): string | undefined {
  if (book.startedAt) {
    return book.startedAt.slice(0, 10);
  }
  if (book.createdAt) {
    return book.createdAt.slice(0, 10);
  }
  return undefined;
}

/** 시작일 포함 오늘까지의 일수 (시작 당일 = 1일차) */
export function getInclusiveReadingDays(sinceDate: string): number {
  const start = parseDateOnly(sinceDate);
  const today = parseDateOnly(todayDateOnlyString());
  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  return Math.max(1, diffDays + 1);
}

/** 읽는 중인 책들 중 가장 긴 독서 일차 */
export function getMaxReadingDayCount(readingBooks: Book[]): number {
  if (readingBooks.length === 0) {
    return 0;
  }

  return readingBooks.reduce((max, book) => {
    const startDate = getReadingStartDate(book);
    if (!startDate) {
      return max;
    }
    return Math.max(max, getInclusiveReadingDays(startDate));
  }, 0);
}
