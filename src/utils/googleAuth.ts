import Constants from 'expo-constants';
import { makeRedirectUri } from 'expo-auth-session';
import { Platform } from 'react-native';

export function getGoogleRedirectUri(): string {
  if (Platform.OS === 'web') {
    return makeRedirectUri({ preferLocalhost: true });
  }

  const slug = Constants.expoConfig?.slug ?? 'gwongwon';
  const owner = Constants.expoConfig?.owner;
  const projectName =
    owner && slug ? `@${owner}/${slug}` : Constants.expoConfig?.originalFullName;

  if (projectName) {
    return `https://auth.expo.io/${projectName}`;
  }

  return `https://auth.expo.io/@anonymous/${slug}`;
}

export function getGoogleRedirectUriHints(): string[] {
  if (Platform.OS === 'web') {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost:8090';
    return [
      `JavaScript 원본: ${origin}`,
      'Firebase > Authentication > 설정 > 승인된 도메인에 localhost 추가',
    ];
  }

  const primary = getGoogleRedirectUri();
  return [
    primary,
    'https://auth.expo.io/@anonymous/gwongwon',
  ];
}
