import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { BookScannerModal } from './BookScannerModal';
import { useApp } from '../context/AppContext';
import { searchBooks, type BookSearchResult } from '../utils/bookSearch';
import { isBookSearchConfigured } from '../utils/bookSearchConfig';

interface BookSearchProps {
  title: string;
  author: string;
  publisher: string;
  coverUrl?: string;
  coverId?: number;
  onSelect: (result: BookSearchResult) => void;
  onClearSelection: () => void;
}

function resultKey(result: BookSearchResult, index: number) {
  return `${result.coverId ?? 'no-cover'}-${result.title}-${result.author ?? ''}-${index}`;
}

function formatMeta(result: BookSearchResult): string | undefined {
  const parts: string[] = [];
  if (result.publisher) {
    parts.push(result.publisher);
  }
  if (result.publishYear) {
    parts.push(String(result.publishYear));
  }
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

function isSameSelection(
  result: BookSearchResult,
  title: string,
  author: string,
  publisher: string,
  coverId?: number,
  coverUrl?: string,
) {
  const titleMatch = result.title.trim() === title.trim();
  const authorMatch = !result.author || !author.trim() || result.author.trim() === author.trim();
  const publisherMatch =
    !result.publisher || !publisher.trim() || result.publisher.trim() === publisher.trim();
  if (!titleMatch || !authorMatch || !publisherMatch) {
    return false;
  }
  if (coverId && result.coverId) {
    return coverId === result.coverId;
  }
  if (coverUrl && result.coverUrl) {
    return coverUrl === result.coverUrl;
  }
  return titleMatch;
}

export function BookSearch({
  title,
  author,
  publisher,
  coverUrl,
  coverId,
  onSelect,
  onClearSelection,
}: BookSearchProps) {
  const { colors } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState(title || '');
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedResult, setSelectedResult] = useState<BookSearchResult | null>(null);
  const [scannerVisible, setScannerVisible] = useState(false);

  const hasSelection = Boolean(selectedResult || coverUrl || coverId);

  function handleScanResults(nextResults: BookSearchResult[], localCoverUri?: string) {
    setError('');
    if (nextResults.length === 0) {
      setError('스캔 결과를 찾지 못했어요. 제목으로 검색해 보세요.');
      return;
    }

    const withCover = nextResults.map((item) => ({
      ...item,
      localCoverUri: item.coverUrl ? undefined : (item.localCoverUri ?? localCoverUri),
    }));

    setResults(withCover);

    const best = withCover.find((item) => item.title.trim().length > 0) ?? withCover[0];
    if (best.title.trim().length > 0) {
      setQuery(best.title);
      if (withCover.length === 1) {
        handleSelect(best);
      }
      return;
    }

    if (localCoverUri) {
      handleSelect({ title: query.trim(), localCoverUri });
      setError('표지는 저장됐어요. 제목을 입력하거나 검색해 주세요.');
    }
  }

  async function handleSearch() {
    const searchQuery = query.trim();
    if (searchQuery.length < 2) {
      setError('두 글자 이상 입력해 주세요.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const next = await searchBooks(searchQuery);
      setResults(next);
      if (next.length === 0) {
        setError(
          isBookSearchConfigured()
            ? '검색 결과가 없어요. 제목을 바꿔서 다시 검색해 보세요.'
            : '책 검색 API가 설정되지 않았어요. 프로젝트 .env에 네이버 또는 알라딘 API 키를 추가한 뒤 앱을 재시작해 주세요.',
        );
      }
    } catch {
      setError('검색에 실패했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(result: BookSearchResult) {
    setSelectedResult(result);
    onSelect(result);
  }

  function handleClear() {
    setSelectedResult(null);
    setResults([]);
    onClearSelection();
  }

  const displayResult =
    selectedResult ??
    (title.trim()
      ? {
          title,
          author: author.trim() || undefined,
          publisher: publisher.trim() || undefined,
          coverUrl,
          coverId,
        }
      : null);

  return (
    <View style={styles.wrapper}>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="책 제목으로 검색"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <Pressable
          onPress={() => setScannerVisible(true)}
          style={[styles.scanButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          accessibilityLabel="책 표지 스캔"
        >
          <Ionicons name="scan-outline" size={22} color={colors.primary} />
        </Pressable>
        <Pressable
          onPress={handleSearch}
          style={[styles.searchButton, { backgroundColor: colors.primary }]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.searchButtonText}>검색</Text>
          )}
        </Pressable>
      </View>

      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

      {displayResult && hasSelection ? (
        <View
          style={[styles.selectedCard, { backgroundColor: colors.card, borderColor: colors.primary }]}
        >
          {displayResult.coverUrl ? (
            <Image source={{ uri: displayResult.coverUrl }} style={styles.selectedCover} resizeMode="cover" />
          ) : (
            <View style={[styles.coverPlaceholder, { backgroundColor: colors.background }]}>
              <Text style={[styles.coverPlaceholderText, { color: colors.textSecondary }]}>표지{'\n'}없음</Text>
            </View>
          )}
          <View style={styles.selectedInfo}>
            <Text style={[styles.selectedLabel, { color: colors.primary }]}>선택된 책</Text>
            <Text style={[styles.selectedTitle, { color: colors.text }]} numberOfLines={2}>
              {displayResult.title}
            </Text>
            {displayResult.author ? (
              <Text style={[styles.selectedMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                {displayResult.author}
              </Text>
            ) : null}
            {formatMeta(displayResult) ? (
              <Text style={[styles.selectedMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                {formatMeta(displayResult)}
              </Text>
            ) : null}
            <Pressable onPress={handleClear}>
              <Text style={[styles.clearText, { color: colors.danger }]}>선택 해제</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {results.length > 0 ? (
        <ScrollView
          style={styles.results}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {results.map((result, index) => {
            const selected = isSameSelection(result, title, author, publisher, coverId, coverUrl);
            const meta = formatMeta(result);

            return (
              <Pressable
                key={resultKey(result, index)}
                onPress={() => handleSelect(result)}
                style={[
                  styles.resultRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: selected ? colors.primary : colors.border,
                    borderWidth: selected ? 2 : 1,
                  },
                ]}
              >
                {result.coverUrl ? (
                  <Image source={{ uri: result.coverUrl }} style={styles.resultCover} resizeMode="cover" />
                ) : (
                  <View style={[styles.coverPlaceholder, styles.resultCover, { backgroundColor: colors.background }]}>
                    <Text style={[styles.coverPlaceholderText, { color: colors.textSecondary }]}>표지{'\n'}없음</Text>
                  </View>
                )}
                <View style={styles.resultInfo}>
                  <Text style={[styles.resultTitle, { color: colors.text }]} numberOfLines={2}>
                    {result.title}
                  </Text>
                  {result.author ? (
                    <Text style={[styles.resultMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                      {result.author}
                    </Text>
                  ) : null}
                  {meta ? (
                    <Text style={[styles.resultMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                      {meta}
                    </Text>
                  ) : null}
                  {selected ? (
                    <Text style={[styles.selectedBadge, { color: colors.primary }]}>선택됨</Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <BookScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onResults={handleScanResults}
        onUpgrade={() => router.push('/settings')}
        colors={colors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 10 },
  searchRow: { flexDirection: 'row', gap: 8 },
  // Starbucks: pill buttons, 12px card radius
  scanButton: {
    width: 48,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    letterSpacing: -0.16,
  },
  searchButton: {
    borderRadius: 999,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 64,
    paddingVertical: 12,
  },
  searchButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, letterSpacing: -0.16 },
  error: { fontSize: 13 },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  selectedCover: { width: 72, height: 108, borderRadius: 8, backgroundColor: '#d6dbde' },
  selectedInfo: { flex: 1, gap: 4 },
  selectedLabel: { fontSize: 13, fontWeight: '700', letterSpacing: -0.16 },
  selectedTitle: { fontSize: 16, fontWeight: '700', lineHeight: 22, letterSpacing: -0.16 },
  selectedMeta: { fontSize: 13, lineHeight: 18 },
  clearText: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  results: { maxHeight: 280 },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  resultCover: { width: 56, height: 84, borderRadius: 8, backgroundColor: '#d6dbde' },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  coverPlaceholderText: { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 14 },
  resultInfo: { flex: 1, gap: 3 },
  resultTitle: { fontSize: 15, fontWeight: '700', lineHeight: 20, letterSpacing: -0.16 },
  resultMeta: { fontSize: 13, lineHeight: 18 },
  selectedBadge: { fontSize: 12, fontWeight: '700', marginTop: 2 },
});
