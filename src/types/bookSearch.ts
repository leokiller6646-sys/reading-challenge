export interface BookSearchResult {
  title: string;
  author?: string;
  publisher?: string;
  publishYear?: number;
  coverId?: number;
  coverUrl?: string;
  isbn?: string;
  /** 스캔으로 촬영한 표지 (저장 전 file://) */
  localCoverUri?: string;
}

export const BOOK_SEARCH_LIMIT = 5;
