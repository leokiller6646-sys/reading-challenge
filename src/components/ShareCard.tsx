import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { StarRating } from './StarRating';
import {
  getMotivationMessage,
  getShareCardTheme,
  type ShareCardThemeId,
} from './shareCardThemes';
import type { Book } from '../types';
import { formatReadingPeriod } from '../utils/date';
import { getBookCoverUri } from '../utils/bookCover';

function formatSlashDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const parts = dateStr.slice(0, 10).split('-');
  if (parts.length < 3) return '';
  return `${parseInt(parts[1])}/${parseInt(parts[2])}`;
}

function formatKorPeriod(book: Book): string {
  const start = formatSlashDate(book.startedAt);
  const end = formatSlashDate(book.finishedAt);
  if (start && end) return `${start} ~ ${end}`;
  if (start) return `${start} ~`;
  if (end) return `~ ${end}`;
  return '';
}

const CARD_WIDTH = 320;
const CARD_HEIGHT = 420;

interface ProgressShareCardProps {
  year: number;
  current: number;
  total: number;
  themeId?: ShareCardThemeId;
  readingCount?: number;
  monthCount?: number;
}

export const ProgressShareCard = forwardRef<View, ProgressShareCardProps>(
  function ProgressShareCard(
    { year, current, total, themeId = 'forest', readingCount = 0, monthCount = 0 },
    ref,
  ) {
    const theme = getShareCardTheme(themeId);
    const percent = total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0;
    const message = getMotivationMessage(current, total);
    const remaining = Math.max(total - current, 0);

    return (
      <View
        ref={ref}
        style={[
          styles.card,
          {
            backgroundColor: theme.background,
            borderColor: theme.border,
          },
        ]}
        collapsable={false}
      >
        <CardDecoration themeId={themeId} theme={theme} percent={percent} />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={[styles.badge, { backgroundColor: theme.badge }]}>
              <Text style={[styles.badgeText, { color: theme.badgeText }]}>북로그</Text>
            </View>
            <Text style={[styles.yearChip, { color: theme.textMuted }]}>{year}</Text>
          </View>

          <Text style={[styles.headline, { color: theme.text }]}>올해 독서 챌린지</Text>
          <Text style={[styles.slogan, { color: theme.textMuted }]}>올해, 몇 권?</Text>

          <View style={styles.countBlock}>
            <Text style={[styles.count, { color: theme.text }]}>{current}</Text>
            <View style={styles.countMeta}>
              <Text style={[styles.countSlash, { color: theme.textMuted }]}>/ {total}권</Text>
              <Text style={[styles.percentBig, { color: theme.accent }]}>{percent}%</Text>
            </View>
          </View>

          <View style={[styles.track, { backgroundColor: theme.progressTrack }]}>
            <View
              style={[
                styles.fill,
                { width: `${percent}%`, backgroundColor: theme.progressFill },
              ]}
            />
          </View>

          <Text style={[styles.message, { color: theme.text }]}>{message}</Text>

          <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
            <StatItem label="이번 달" value={`${monthCount}권`} theme={theme} />
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <StatItem label="읽는 중" value={`${readingCount}권`} theme={theme} />
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <StatItem label="남은 권수" value={`${remaining}권`} theme={theme} />
          </View>

          <Text style={[styles.footer, { color: theme.accent }]}>gwongwon · 독서 기록 앱</Text>
        </View>
      </View>
    );
  },
);

function StatItem({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof getShareCardTheme>;
}) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statLabel, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

function CardDecoration({
  themeId,
  theme,
  percent,
}: {
  themeId: ShareCardThemeId;
  theme: ReturnType<typeof getShareCardTheme>;
  percent: number;
}) {
  if (themeId === 'forest') {
    return (
      <>
        <View style={[styles.decoCircle, styles.forestCircle1, { backgroundColor: theme.accentSoft }]} />
        <View style={[styles.decoCircle, styles.forestCircle2, { backgroundColor: theme.accent, opacity: 0.12 }]} />
        <Text style={styles.decoEmoji}>📚</Text>
      </>
    );
  }

  if (themeId === 'midnight') {
    return (
      <>
        <View style={[styles.decoCircle, styles.midnightCircle1, { backgroundColor: theme.accent, opacity: 0.15 }]} />
        <View style={[styles.decoCircle, styles.midnightCircle2, { borderColor: theme.accent, borderWidth: 1 }]} />
        <Text style={styles.decoEmoji}>🌙</Text>
      </>
    );
  }

  if (themeId === 'sunset') {
    return (
      <>
        <View style={[styles.sunsetBand, { backgroundColor: theme.accentSoft }]} />
        <View style={[styles.decoCircle, styles.sunsetCircle, { backgroundColor: theme.accent, opacity: 0.2 }]} />
        <Text style={styles.decoEmoji}>🌅</Text>
      </>
    );
  }

  if (themeId === 'lavender') {
    return (
      <>
        <View style={[styles.lavenderBlob1, { backgroundColor: theme.accentSoft }]} />
        <View style={[styles.lavenderBlob2, { backgroundColor: theme.accent, opacity: 0.1 }]} />
        <Text style={styles.decoEmoji}>💜</Text>
      </>
    );
  }

  if (themeId === 'ocean') {
    return (
      <>
        <View style={[styles.oceanWave, { backgroundColor: theme.accentSoft }]} />
        <View style={[styles.oceanWave2, { backgroundColor: theme.accent, opacity: 0.08 }]} />
        <Text style={styles.decoEmoji}>🌊</Text>
      </>
    );
  }

  return (
    <>
      <View style={[styles.minimalLine, { backgroundColor: theme.accent }]} />
      <Text style={[styles.minimalPercent, { color: theme.accent }]}>{percent}%</Text>
    </>
  );
}

interface BookShareCardProps {
  book: Book;
  themeId?: ShareCardThemeId;
}

export const BookShareCard = forwardRef<View, BookShareCardProps>(function BookShareCard(
  { book, themeId = 'forest' },
  ref,
) {
  const theme = getShareCardTheme(themeId);
  const coverUri = getBookCoverUri(book);
  const korPeriod = formatKorPeriod(book);
  const reviewSnippet = book.review
    ? book.review.length > 80
      ? `${book.review.slice(0, 80)}…`
      : book.review
    : null;

  return (
    <View
      ref={ref}
      style={[bookCardStyles.card, { backgroundColor: theme.background, borderColor: theme.border }]}
      collapsable={false}
    >
      {/* 배경 장식 */}
      <BookCardDecoration themeId={themeId} theme={theme} />

      <View style={bookCardStyles.content}>
        {/* 상단 브랜드 배지 */}
        <View style={bookCardStyles.topRow}>
          <View style={[bookCardStyles.badge, { backgroundColor: theme.badge }]}>
            <Text style={[bookCardStyles.badgeText, { color: theme.badgeText }]}>북로그</Text>
          </View>
          <Text style={[bookCardStyles.completedLabel, { color: theme.textMuted }]}>완독</Text>
        </View>

        {/* 제목 */}
        <Text style={[bookCardStyles.title, { color: theme.text }]} numberOfLines={3}>
          {book.title}
        </Text>

        {/* 저자 */}
        {book.author ? (
          <Text style={[bookCardStyles.author, { color: theme.textMuted }]} numberOfLines={1}>
            {book.author}
            {book.publisher ? ` · ${book.publisher}` : ''}
          </Text>
        ) : null}

        {/* 책 표지 — 저자 아래 */}
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={[bookCardStyles.cover, { borderColor: theme.border }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[bookCardStyles.coverPlaceholder, { backgroundColor: theme.accentSoft, borderColor: theme.border }]}>
            <Text style={[bookCardStyles.coverPlaceholderText, { color: theme.accent }]}>
              {book.title.slice(0, 1)}
            </Text>
          </View>
        )}

        {/* 구분선 */}
        <View style={[bookCardStyles.divider, { backgroundColor: theme.border }]} />

        {/* 별점 */}
        {book.rating ? (
          <View style={bookCardStyles.starsRow}>
            {Array.from({ length: 5 }, (_, i) => (
              <Text
                key={i}
                style={[bookCardStyles.star, { color: i < book.rating! ? theme.accent : theme.border }]}
              >
                ★
              </Text>
            ))}
          </View>
        ) : null}

        {/* 감상 한줄 */}
        {reviewSnippet ? (
          <View style={[bookCardStyles.quoteBox, { backgroundColor: theme.accentSoft }]}>
            <Text style={[bookCardStyles.quoteText, { color: theme.text }]}>
              "{reviewSnippet}"
            </Text>
          </View>
        ) : null}

        {/* 날짜: ~월~일 부터 ~월~일 까지 */}
        {korPeriod ? (
          <Text style={[bookCardStyles.period, { color: theme.accent }]}>
            {korPeriod}
          </Text>
        ) : null}
      </View>
    </View>
  );
});

function BookCardDecoration({
  themeId,
  theme,
}: {
  themeId: ShareCardThemeId;
  theme: ReturnType<typeof getShareCardTheme>;
}) {
  if (themeId === 'forest') {
    return (
      <>
        <View style={[bookCardDeco.circle, bookCardDeco.tr, { backgroundColor: theme.accentSoft }]} />
        <View style={[bookCardDeco.circle, bookCardDeco.bl, { backgroundColor: theme.accent, opacity: 0.1 }]} />
        <Text style={bookCardDeco.emoji}>📖</Text>
      </>
    );
  }
  if (themeId === 'midnight') {
    return (
      <>
        <View style={[bookCardDeco.circle, bookCardDeco.tr, { backgroundColor: theme.accent, opacity: 0.12 }]} />
        <View style={[bookCardDeco.circleOutline, bookCardDeco.bl, { borderColor: theme.accent }]} />
        <Text style={bookCardDeco.emoji}>🌙</Text>
      </>
    );
  }
  if (themeId === 'sunset') {
    return (
      <>
        <View style={[bookCardDeco.topBand, { backgroundColor: theme.accentSoft }]} />
        <View style={[bookCardDeco.circle, bookCardDeco.tr, { backgroundColor: theme.accent, opacity: 0.18 }]} />
        <Text style={bookCardDeco.emoji}>🌅</Text>
      </>
    );
  }
  if (themeId === 'lavender') {
    return (
      <>
        <View style={[bookCardDeco.blob, bookCardDeco.tr, { backgroundColor: theme.accentSoft }]} />
        <View style={[bookCardDeco.blob, bookCardDeco.bl, { backgroundColor: theme.accent, opacity: 0.1 }]} />
        <Text style={bookCardDeco.emoji}>💜</Text>
      </>
    );
  }
  if (themeId === 'ocean') {
    return (
      <>
        <View style={[bookCardDeco.wave, { backgroundColor: theme.accentSoft }]} />
        <Text style={[bookCardDeco.emoji, { bottom: 90 }]}>🌊</Text>
      </>
    );
  }
  return (
    <>
      <View style={[bookCardDeco.minimalLine, { backgroundColor: theme.accent }]} />
      <Text style={bookCardDeco.emoji}>✨</Text>
    </>
  );
}

const bookCardDeco = StyleSheet.create({
  circle: { position: 'absolute', width: 110, height: 110, borderRadius: 55 },
  circleOutline: { position: 'absolute', width: 70, height: 70, borderRadius: 35, borderWidth: 1 },
  blob: { position: 'absolute', width: 140, height: 140, borderRadius: 70 },
  tr: { top: -30, right: -30 },
  bl: { bottom: 40, left: -30 },
  topBand: { position: 'absolute', top: 0, left: 0, right: 0, height: 90 },
  wave: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, borderTopLeftRadius: 50, borderTopRightRadius: 50 },
  minimalLine: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  emoji: { position: 'absolute', bottom: 80, right: 18, fontSize: 32, opacity: 0.3 },
});

const bookCardStyles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    minHeight: 320,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 24,
    gap: 12,
    zIndex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 12, fontWeight: '800' },
  completedLabel: { fontSize: 13, fontWeight: '700' },

  title: {
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 34,
    letterSpacing: -0.5,
    marginTop: 4,
  },
  author: { fontSize: 13, fontWeight: '500' },

  cover: {
    width: 100,
    height: 144,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  coverPlaceholder: {
    width: 100,
    height: 144,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  coverPlaceholderText: {
    fontSize: 36,
    fontWeight: '900',
  },

  divider: { height: StyleSheet.hairlineWidth, marginVertical: 2 },

  starsRow: { flexDirection: 'row', gap: 3 },
  star: { fontSize: 18 },

  quoteBox: {
    borderRadius: 10,
    padding: 12,
  },
  quoteText: { fontSize: 13, lineHeight: 20, fontStyle: 'italic' },

  period: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 'auto',
    paddingTop: 4,
  },
});

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,   // Starbucks card radius
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    zIndex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  yearChip: { fontSize: 14, fontWeight: '700' },
  headline: { fontSize: 22, fontWeight: '800', marginTop: 16, lineHeight: 30, letterSpacing: -0.5 },
  slogan: { fontSize: 14, marginTop: 2, letterSpacing: -0.16 },
  countBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  count: { fontSize: 64, fontWeight: '900', lineHeight: 68, letterSpacing: -2 },
  countMeta: { paddingBottom: 10, gap: 2 },
  countSlash: { fontSize: 18, fontWeight: '600' },
  percentBig: { fontSize: 20, fontWeight: '800' },
  track: {
    height: 14,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: { height: '100%', borderRadius: 999 },
  message: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 4,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statLabel: { fontSize: 11, fontWeight: '500' },
  statValue: { fontSize: 14, fontWeight: '800' },
  statDivider: { width: 1, height: '100%' },
  footer: { fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 },
  decoCircle: { position: 'absolute', borderRadius: 999 },
  forestCircle1: { width: 120, height: 120, top: -30, right: -20 },
  forestCircle2: { width: 80, height: 80, bottom: 60, left: -20 },
  midnightCircle1: { width: 140, height: 140, top: -50, right: -40 },
  midnightCircle2: { width: 60, height: 60, bottom: 80, right: 24, opacity: 0.4 },
  sunsetBand: { position: 'absolute', top: 0, left: 0, right: 0, height: 100 },
  sunsetCircle: { width: 100, height: 100, top: 20, right: -20 },
  lavenderBlob1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 80,
    top: -40,
    right: -50,
  },
  lavenderBlob2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    bottom: 40,
    left: -30,
  },
  oceanWave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
  },
  oceanWave2: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  minimalLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 4,
    borderRadius: 2,
  },
  minimalPercent: {
    position: 'absolute',
    top: 20,
    right: 20,
    fontSize: 28,
    fontWeight: '900',
    opacity: 0.15,
  },
  decoEmoji: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    fontSize: 36,
    opacity: 0.35,
  },
  bookCard: {
    width: CARD_WIDTH,
    backgroundColor: '#f2f0eb',     // Starbucks Neutral Warm
    borderRadius: 12,               // Starbucks card radius
    padding: 24,
    gap: 10,
    borderWidth: 1,
    borderColor: '#d6dbde',
  },
  bookBrand: { fontSize: 18, fontWeight: '800', color: '#006241', letterSpacing: -0.16 },
  bookTitle: { fontSize: 24, fontWeight: '800', color: 'rgba(0,0,0,0.87)', marginTop: 8, letterSpacing: -0.5 },
  bookAuthor: { fontSize: 15, color: 'rgba(0,0,0,0.58)' },
  period: { fontSize: 14, color: 'rgba(0,0,0,0.58)' },
  review: { fontSize: 16, lineHeight: 24, color: 'rgba(0,0,0,0.87)', marginTop: 8 },
  bookFooter: { fontSize: 13, color: '#00754A', fontWeight: '700', marginTop: 8, letterSpacing: -0.16 },
});

export const SHARE_CARD_SIZE = { width: CARD_WIDTH, height: CARD_HEIGHT };
