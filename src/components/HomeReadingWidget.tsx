import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import type { Book } from '../types';
import { getBookCoverUri } from '../utils/bookCover';
import { getMaxReadingDayCount } from '../utils/readingDays';
import { parseDateOnly } from '../utils/date';

const AUTO_INTERVAL = 4000; // 4초마다 전환

interface HomeReadingWidgetProps {
  readingBooks: Book[];
  onPress?: () => void;
}

export function HomeReadingWidget({ readingBooks, onPress }: HomeReadingWidgetProps) {
  const { colors } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const count = readingBooks.length;

  // 책 목록이 바뀌면 인덱스 리셋
  useEffect(() => {
    setCurrentIndex(0);
  }, [count]);

  // 자동 전환
  useEffect(() => {
    if (count <= 1) return;

    timerRef.current = setTimeout(() => {
      advance(1);
    }, AUTO_INTERVAL);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, count]);

  function advance(dir: 1 | -1) {
    // 페이드 + 슬라이드 아웃
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: dir * -24, duration: 300, useNativeDriver: true }),
    ]).start(() => {
      setCurrentIndex((prev) => (prev + dir + count) % count);
      translateX.setValue(dir * 24);
      // 페이드 + 슬라이드 인
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    });
  }

  function handleDotPress(index: number) {
    if (index === currentIndex) return;
    advance(index > currentIndex ? 1 : -1);
  }

  const primaryBook = count === 0 ? null : readingBooks[currentIndex] ?? readingBooks[0];
  const dayCount = getMaxReadingDayCount(readingBooks);

  const inner = (
    <View style={[styles.card, { backgroundColor: colors.primaryDark }]}>
      {/* 배경 장식 */}
      <View style={[styles.deco1, { backgroundColor: colors.primary, opacity: 0.25 }]} />
      <View style={[styles.deco2, { backgroundColor: colors.accent, opacity: 0.12 }]} />

      {primaryBook ? (
        <>
          {/* 전환 애니메이션 래퍼 */}
          <Animated.View style={[styles.animWrap, { opacity, transform: [{ translateX }] }]}>
            <BookContent book={primaryBook} dayCount={dayCount} colors={colors} />
          </Animated.View>

          {/* 상단 우측 카운터 */}
          {count > 1 && (
            <View style={[styles.counterBadge, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
              <Text style={styles.counterText}>외 {count - 1}권</Text>
            </View>
          )}

          {/* 하단 도트 인디케이터 */}
          {count > 1 && (
            <View style={styles.dots}>
              {readingBooks.map((_, i) => (
                <Pressable key={i} onPress={() => handleDotPress(i)} hitSlop={8}>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: i === currentIndex ? '#fff' : 'rgba(255,255,255,0.35)',
                        width: i === currentIndex ? 16 : 6,
                      },
                    ]}
                  />
                </Pressable>
              ))}
            </View>
          )}
        </>
      ) : (
        <EmptyContent colors={colors} />
      )}
    </View>
  );

  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}>
      {inner}
    </Pressable>
  ) : (
    <View style={styles.wrapper}>{inner}</View>
  );
}

function BookContent({
  book,
  dayCount,
  colors,
}: {
  book: Book;
  dayCount: number;
  colors: ReturnType<typeof useApp>['colors'];
}) {
  const coverUri = getBookCoverUri(book);

  return (
    <View style={styles.content}>
      {/* 상태 라벨 */}
      <View style={styles.topRow}>
        <View style={[styles.pill, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
          <View style={[styles.liveDot, { backgroundColor: colors.accent }]} />
          <Text style={styles.pillText}>읽는 중</Text>
        </View>
      </View>

      {/* 책 정보 */}
      <View style={styles.bookRow}>
        <View style={styles.coverShadow}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
          ) : (
            <View style={styles.coverFallback}>
              <Text style={styles.coverFallbackText}>{book.title.slice(0, 1)}</Text>
            </View>
          )}
        </View>

        <View style={styles.bookText}>
          <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
          {book.author ? (
            <Text style={styles.bookAuthor} numberOfLines={1}>{book.author}</Text>
          ) : null}
          <View style={[styles.dayBadge, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
            <Ionicons name="flame-outline" size={13} color={colors.accent} />
            <Text style={[styles.dayText, { color: colors.accent }]}>{dayCount}일째</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function EmptyContent({ colors }: { colors: ReturnType<typeof useApp>['colors'] }) {
  return (
    <View style={[styles.content, styles.emptyContent]}>
      <View style={[styles.emptyIcon, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
        <Ionicons name="book-outline" size={28} color="rgba(255,255,255,0.6)" />
      </View>
      <Text style={styles.emptyTitle}>지금 읽는 책이 없어요</Text>
      <Text style={[styles.emptyDesc, { color: 'rgba(255,255,255,0.55)' }]}>
        + 책 추가를 눌러 독서를 시작해 보세요
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginHorizontal: 20 },
  pressed: { opacity: 0.92 },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#1E3A8A',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  deco1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    top: -60,
    right: -40,
  },
  deco2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    bottom: -30,
    left: -20,
  },
  animWrap: {
    zIndex: 1,
  },
  counterBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    zIndex: 2,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingBottom: 14,
    paddingTop: 4,
    zIndex: 2,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },

  content: {
    padding: 20,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  bookRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  coverShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  cover: {
    width: 70,
    height: 100,
    borderRadius: 8,
  },
  coverFallback: {
    width: 70,
    height: 100,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverFallbackText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#fff',
  },
  bookText: {
    flex: 1,
    gap: 6,
    paddingTop: 4,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  bookAuthor: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 4,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '700',
  },

  emptyContent: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
