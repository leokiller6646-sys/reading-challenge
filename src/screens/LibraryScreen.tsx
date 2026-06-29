import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { filterBooksByQuery, sortBooks, useApp } from '../context/AppContext';
import type { Book, LibraryFilter, SortOrder } from '../types';
import { getBookDetailPath } from '../utils/bookNavigation';

const FILTERS: { value: LibraryFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'reading', label: '읽는 중' },
  { value: 'finished', label: '완독' },
];

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'recent', label: '최신순' },
  { value: 'rating', label: '별점순' },
];

function mergeLibraryBooks(readingBooks: Book[], yearBooks: Book[]): Book[] {
  const ids = new Set<string>();
  const merged: Book[] = [];
  for (const book of [...readingBooks, ...yearBooks]) {
    if (!ids.has(book.id)) {
      ids.add(book.id);
      merged.push(book);
    }
  }
  return merged;
}

function getEmptyState(filter: LibraryFilter) {
  if (filter === 'reading') {
    return { title: '읽는 중인 책이 없어요', description: '지금 읽고 있는 책을 추가해 보세요.' };
  }
  if (filter === 'finished') {
    return { title: '완독한 책이 없어요', description: '읽던 책을 완독 처리하면 이곳에 모입니다.' };
  }
  return { title: '서재가 비어 있어요', description: '책을 추가하고 독서 기록을 시작해 보세요.' };
}

export default function LibraryScreen() {
  const router = useRouter();
  const { colors, yearBooks, readingBooks, libraryFilter, setLibraryFilter, sortOrder, setSortOrder } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const allBooks = useMemo(() => mergeLibraryBooks(readingBooks, yearBooks), [readingBooks, yearBooks]);

  const sourceBooks = useMemo(() => {
    if (libraryFilter === 'reading') return readingBooks;
    if (libraryFilter === 'finished') return yearBooks;
    return allBooks;
  }, [libraryFilter, readingBooks, yearBooks, allBooks]);

  const books = useMemo(
    () => filterBooksByQuery(sortBooks(sourceBooks, sortOrder), searchQuery),
    [sourceBooks, sortOrder, searchQuery],
  );

  const filterCounts: Record<LibraryFilter, number> = useMemo(
    () => ({
      all: allBooks.length,
      reading: readingBooks.length,
      finished: yearBooks.length,
    }),
    [allBooks.length, readingBooks.length, yearBooks.length],
  );

  const emptyState = getEmptyState(libraryFilter);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── 헤더 ──────────────────────────────────── */}
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>내 서재</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              읽는 중 <Text style={{ fontWeight: '700', color: colors.primary }}>{readingBooks.length}</Text>권 · 완독{' '}
              <Text style={{ fontWeight: '700', color: colors.accent }}>{yearBooks.length}</Text>권
            </Text>
          </View>
          <Pressable
            onPress={() => setSortOrder(sortOrder === 'recent' ? 'rating' : 'recent')}
            style={[styles.sortBtn, { backgroundColor: colors.card }]}
          >
            <Ionicons name="swap-vertical-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.sortBtnText, { color: colors.textSecondary }]}>
              {SORT_OPTIONS.find((s) => s.value === sortOrder)?.label}
            </Text>
          </Pressable>
        </View>

        {/* ── 검색창 ───────────────────────────────── */}
        <View
          style={[
            styles.searchWrap,
            {
              backgroundColor: colors.card,
              borderColor: searchFocused ? colors.primary : colors.border,
              shadowOpacity: searchFocused ? 0.1 : 0.04,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={searchFocused ? colors.primary : colors.textSecondary}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="책 제목 · 저자 검색"
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {/* ── 필터 + 결과 수 ─────────────────────── */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = libraryFilter === f.value;
            const count = filterCounts[f.value];
            return (
              <Pressable
                key={f.value}
                onPress={() => setLibraryFilter(f.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#fff' : colors.textSecondary }]}>
                  {f.label}
                </Text>
                {count > 0 && (
                  <View
                    style={[
                      styles.chipCount,
                      { backgroundColor: active ? 'rgba(255,255,255,0.25)' : colors.primaryDeep },
                    ]}
                  >
                    <Text style={[styles.chipCountText, { color: active ? '#fff' : colors.primary }]}>
                      {count}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
          {searchQuery.length > 0 && (
            <View style={[styles.resultBadge, { backgroundColor: colors.primaryDeep }]}>
              <Text style={[styles.resultBadgeText, { color: colors.primary }]}>
                {books.length}건
              </Text>
            </View>
          )}
        </View>

        {/* ── 책 목록 ──────────────────────────────── */}
        {books.length === 0 ? (
          <EmptyState title={emptyState.title} description={emptyState.description} />
        ) : (
          <View style={styles.list}>
            {books.map((book) => (
              <Pressable
                key={book.id}
                onPress={() => router.push(getBookDetailPath(book))}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <BookCard book={book} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push('/book-form')}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primary },
          pressed && styles.fabPressed,
        ]}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.fabText}>책 추가</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 120, gap: 16 },

  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 3 },

  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sortBtnText: { fontSize: 13, fontWeight: '600' },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    shadowColor: '#000',
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },

  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  chipCount: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  chipCountText: { fontSize: 11, fontWeight: '800' },
  resultBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 'auto',
  },
  resultBadgeText: { fontSize: 13, fontWeight: '700' },

  list: { gap: 12 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingVertical: 14,
    shadowColor: '#2563EB',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 8,
  },
  fabPressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  fabText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
