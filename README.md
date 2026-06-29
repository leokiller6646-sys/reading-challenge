# 권권 (GwonGwon)

올해 독서 목표를 세우고, 완독한 책을 기록하는 모바일 앱입니다.

**슬로건:** 올해, 몇 권?

## 기술 스택

- Expo (React Native)
- TypeScript
- AsyncStorage (기기 로컬 저장)
- Expo Router (하단 탭 네비게이션)

## 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm start
```

### 3. 휴대폰에서 테스트 (추천)

1. [Expo Go](https://expo.dev/go) 앱을 설치합니다.
2. PC와 휴대폰이 같은 Wi-Fi에 연결되어 있는지 확인합니다.
3. `npm start` 후 나오는 QR 코드를 스캔합니다.

### 4. Android 에뮬레이터

```bash
npm run android
```

## MVP 기능

- 온보딩: 올해 목표 설정 (기본 24권)
- 홈: 진행률, 이번 달 완독, 최근 책
- 서재: 완독 목록 (최신순 / 별점순)
- 통계: 월별 완독 차트, 평균 별점
- 설정: 목표 변경, 라이트/다크/시스템 테마
- 책 추가/수정/삭제

## 배포 계획

- **지금:** Expo Go로 무료 테스트
- **나중:** EAS Build로 Play Store / App Store 출시
- **웹:** `gwongwon.vercel.app` 은 앱스토어 출시 후 랜딩/소개 페이지로 활용 가능

## 비용

- 개발·테스트: **0원** (Expo Go)
- Play Store 출시: **$25** (1회)
- App Store 출시: **$99/년**
