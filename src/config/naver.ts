export const naverClientId = process.env.EXPO_PUBLIC_NAVER_CLIENT_ID ?? '';
export const naverClientSecret = process.env.EXPO_PUBLIC_NAVER_CLIENT_SECRET ?? '';

export function isNaverBookSearchConfigured(): boolean {
  return Boolean(naverClientId && naverClientSecret);
}
