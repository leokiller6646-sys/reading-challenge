export function toDateOnlyString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDateOnly(value: string): Date {
  const normalized = value.slice(0, 10);
  const [year, month, day] = normalized.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayDateOnlyString(): string {
  return toDateOnlyString(new Date());
}

export function formatKoreanMonthDay(value: string | Date): string {
  const date = typeof value === 'string' ? parseDateOnly(value) : value;
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function formatReadingPeriod(
  startedAt?: string,
  finishedAt?: string,
  status: 'reading' | 'finished' = 'finished',
): string {
  if (status === 'reading') {
    if (startedAt) {
      return `${formatKoreanMonthDay(startedAt)} ~ 읽는 중`;
    }
    return '읽는 중';
  }

  if (!finishedAt) {
    return '날짜 미정';
  }
  const endLabel = formatKoreanMonthDay(finishedAt);
  if (!startedAt || startedAt === finishedAt) {
    return endLabel;
  }
  return `${formatKoreanMonthDay(startedAt)} ~ ${endLabel}`;
}

export function isValidDateRange(startedAt: string, finishedAt?: string): boolean {
  if (!finishedAt) {
    return /^\d{4}-\d{2}-\d{2}$/.test(startedAt);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startedAt) || !/^\d{4}-\d{2}-\d{2}$/.test(finishedAt)) {
    return false;
  }
  return parseDateOnly(startedAt).getTime() <= parseDateOnly(finishedAt).getTime();
}
