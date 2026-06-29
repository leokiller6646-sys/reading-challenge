export const palette = {
  light: {
    background: '#F6F8FC',
    card: '#FFFFFF',
    surface: '#F0F4FF',       // 카드 내부 강조 영역
    primary: '#2563EB',
    primaryDark: '#1E3A8A',
    primaryDeep: '#EFF6FF',
    accent: '#22C55E',
    accentDeep: '#F0FDF4',
    text: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',  // 날짜, 힌트 등 3차 텍스트
    star: '#F59E0B',
    border: '#E5E7EB',
    separator: '#F3F4F6',     // 섹션 구분 배경
    danger: '#EF4444',
  },
  dark: {
    background: '#0F172A',
    card: '#1E293B',
    surface: '#1E3A8A',
    primary: '#3B82F6',
    primaryDark: '#2563EB',
    primaryDeep: '#1E3A8A',
    accent: '#4ADE80',
    accentDeep: '#052E16',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',
    star: '#FBBF24',
    border: '#334155',
    separator: '#1E293B',
    danger: '#F87171',
  },
} as const;

export type ThemeMode = 'light' | 'dark';

export const radius = {
  card: 20,
  button: 16,
  input: 12,
  chip: 999,
  sm: 8,
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  strong: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  none: {},
} as const;

/** 4pt 기준 스페이싱 토큰 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  section: 32,
} as const;
