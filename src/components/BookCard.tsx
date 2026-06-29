import { Image, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';
import type { Book } from '../types';
import { getBookCoverUri } from '../utils/bookCover';
import { StarRating } from './StarRating';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { colors } = useApp();
  const coverUri = getBookCoverUri(book);
  const isReading = book.status === 'reading';

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>

      {/* 커버 */}
      <View style={styles.coverWrap}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={[styles.coverFallback, { backgroundColor: colors.primaryDeep }]}>
            <Text style={[styles.coverFallbackText, { color: colors.primary }]}>
              {book.title.slice(0, 1)}
            </Text>
          </View>
        )}
        {/* 상태 점 */}
        <View style={[styles.statusDot, { backgroundColor: isReading ? colors.primary : colors.accent }]} />
      </View>

      {/* 텍스트 */}
      <View style={styles.body}>
        {/* 제목 */}
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {book.title}
        </Text>

        {/* 저자 */}
        {book.author ? (
          <Text style={[styles.author, { color: colors.textSecondary }]} numberOfLines={1}>
            {book.author}
          </Text>
        ) : null}

        <View style={styles.spacer} />

        {/* 별점 또는 상태 */}
        {book.rating ? (
          <StarRating value={book.rating} size={13} />
        ) : (
          <View style={[styles.statusBadge, { backgroundColor: isReading ? `${colors.primary}12` : `${colors.accent}15` }]}>
            <Text style={[styles.statusText, { color: isReading ? colors.primary : colors.accent }]}>
              {isReading ? '읽는 중' : '완독'}
            </Text>
          </View>
        )}

        {/* 메모 한 줄 */}
        {book.review ? (
          <Text style={[styles.review, { color: colors.textTertiary }]} numberOfLines={1}>
            "{book.review}"
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 14,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  coverWrap: {
    position: 'relative',
  },
  cover: {
    width: 64,
    height: 90,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  coverFallback: {
    width: 64,
    height: 90,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverFallbackText: {
    fontSize: 26,
    fontWeight: '800',
  },
  statusDot: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
    letterSpacing: -0.2,
  },
  author: {
    fontSize: 13,
    lineHeight: 18,
  },
  spacer: { flex: 1 },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  review: {
    fontSize: 12,
    lineHeight: 17,
    fontStyle: 'italic',
  },
});
