export type BookStatus = 'reading' | 'finished';

export interface Book {
  id: string;
  title: string;
  author?: string;
  publisher?: string;
  status: BookStatus;
  startedAt?: string;
  finishedAt?: string;
  coverUrl?: string;
  coverId?: number;
  rating?: number;
  review?: string;
  impression?: string;
  createdAt: string;
  updatedAt: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppSettings {
  yearGoal: number;
  year: number;
  theme: ThemePreference;
  onboardingComplete: boolean;
}

export type SortOrder = 'recent' | 'rating';
export type LibraryFilter = 'all' | 'reading' | 'finished';

export interface BookInput {
  title: string;
  author?: string;
  publisher?: string;
  status: BookStatus;
  startedAt?: string;
  finishedAt?: string;
  coverUrl?: string;
  coverId?: number;
  rating?: number;
  review?: string;
  impression?: string;
}
