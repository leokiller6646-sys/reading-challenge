/** EAN-13 / ISBN-10 바코드 값을 ISBN 문자열로 정규화 */
export function normalizeIsbn(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const digits = trimmed.replace(/[^0-9Xx]/g, '');
  if (digits.length === 13 && (digits.startsWith('978') || digits.startsWith('979'))) {
    return digits;
  }
  if (digits.length === 10) {
    return digits.toUpperCase();
  }

  return null;
}

export function isValidIsbn(isbn: string): boolean {
  return normalizeIsbn(isbn) !== null;
}
