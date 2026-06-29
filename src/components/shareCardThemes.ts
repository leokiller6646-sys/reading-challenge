export type ShareCardThemeId = 'forest' | 'midnight' | 'sunset' | 'lavender' | 'ocean' | 'minimal';

export interface ShareCardTheme {
  id: ShareCardThemeId;
  label: string;
  emoji: string;
  background: string;
  accent: string;
  accentSoft: string;
  text: string;
  textMuted: string;
  progressTrack: string;
  progressFill: string;
  border: string;
  badge: string;
  badgeText: string;
}

export const SHARE_CARD_THEMES: ShareCardTheme[] = [
  {
    id: 'forest',
    label: '숲속',
    emoji: '🌿',
    background: '#f2f0eb',
    accent: '#00754A',
    accentSoft: '#d4e9e2',
    text: 'rgba(0,0,0,0.87)',
    textMuted: 'rgba(0,0,0,0.58)',
    progressTrack: '#d6dbde',
    progressFill: '#00754A',
    border: '#d6dbde',
    badge: '#006241',
    badgeText: '#FFFFFF',
  },
  {
    id: 'midnight',
    label: '미드나잇',
    emoji: '🌙',
    background: '#141824',
    accent: '#E8C872',
    accentSoft: '#252B3D',
    text: '#F5F0E6',
    textMuted: '#A8AEC0',
    progressTrack: '#2A3148',
    progressFill: '#E8C872',
    border: '#2E364F',
    badge: '#E8C872',
    badgeText: '#141824',
  },
  {
    id: 'sunset',
    label: '선셋',
    emoji: '🌅',
    background: '#FFF4EB',
    accent: '#E85D3B',
    accentSoft: '#FFE4D4',
    text: '#3D1F14',
    textMuted: '#9A6B5A',
    progressTrack: '#F5D9C8',
    progressFill: '#E85D3B',
    border: '#F0C9B0',
    badge: '#E85D3B',
    badgeText: '#FFFFFF',
  },
  {
    id: 'lavender',
    label: '라벤더',
    emoji: '💜',
    background: '#F3EEFF',
    accent: '#6B4FA0',
    accentSoft: '#E4D9F7',
    text: '#2E2240',
    textMuted: '#7D6B96',
    progressTrack: '#DDD0F5',
    progressFill: '#6B4FA0',
    border: '#C9B8E8',
    badge: '#6B4FA0',
    badgeText: '#FFFFFF',
  },
  {
    id: 'ocean',
    label: '오션',
    emoji: '🌊',
    background: '#EAF6F8',
    accent: '#0D6E7A',
    accentSoft: '#C8E8ED',
    text: '#0A2E33',
    textMuted: '#5A8A90',
    progressTrack: '#B8DDE3',
    progressFill: '#0D6E7A',
    border: '#9DCFD6',
    badge: '#0D6E7A',
    badgeText: '#FFFFFF',
  },
  {
    id: 'minimal',
    label: '미니멀',
    emoji: '✨',
    background: '#FFFFFF',
    accent: '#111111',
    accentSoft: '#F4F4F4',
    text: '#111111',
    textMuted: '#888888',
    progressTrack: '#ECECEC',
    progressFill: '#111111',
    border: '#E0E0E0',
    badge: '#111111',
    badgeText: '#FFFFFF',
  },
];

export function getShareCardTheme(id: ShareCardThemeId): ShareCardTheme {
  return SHARE_CARD_THEMES.find((theme) => theme.id === id) ?? SHARE_CARD_THEMES[0];
}

export function getMotivationMessage(current: number, total: number): string {
  if (total <= 0) {
    return '올해의 독서 여정을 시작해요';
  }
  const percent = (current / total) * 100;
  if (current === 0) {
    return '첫 책이 가장 설레는 순간이에요';
  }
  if (percent >= 100) {
    return '목표 달성! 정말 대단해요 🎉';
  }
  if (percent >= 75) {
    return '거의 다 왔어요, 조금만 더!';
  }
  if (percent >= 50) {
    return '절반을 넘었어요, 멋진 페이스!';
  }
  if (percent >= 25) {
    return '좋은 리듬으로 읽고 있어요';
  }
  return '멋진 시작이에요, 계속 가봐요';
}
