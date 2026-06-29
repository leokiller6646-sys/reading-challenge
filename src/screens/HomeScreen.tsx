import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { HomeReadingWidget } from '../components/HomeReadingWidget';
import { ProgressSummary } from '../components/ProgressBar';
import { ShareProgressModal } from '../components/ShareProgressModal';
import { sortBooks, useApp } from '../context/AppContext';
import { useTabNav } from '../context/TabNavContext';
import { getBookDetailPath } from '../utils/bookNavigation';

export default function HomeScreen() {
  const router = useRouter();
  const { goToLibrary, goToStats } = useTabNav();
  const { colors, settings, finishedCount, readingBooks, yearBooks } = useApp();
  const [shareVisible, setShareVisible] = useState(false);

  const recentFinished = sortBooks(
    yearBooks.filter((b) => b.status === 'finished'),
    'recent',
  ).slice(0, 5);

  const currentMonth = new Date().getMonth();
  const monthCount = yearBooks.filter(
    (b) => b.finishedAt && new Date(b.finishedAt).getMonth() === currentMonth,
  ).length;

  const hour = new Date().getHours();
  const greet =
    hour < 6 ? '밤에도 독서 중이군요' :
    hour < 12 ? '좋은 아침이에요' :
    hour < 18 ? '오늘도 한 페이지씩' :
    '저녁 독서 어떠세요?';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* ── 헤더 ── */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greet, { color: colors.textSecondary }]}>{greet}</Text>
            <Text style={[styles.brand, { color: colors.text }]}>북로그</Text>
          </View>
          <Pressable
            onPress={() => router.push('/book-form')}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </Pressable>
        </View>

        {/* ── 읽는 중 위젯 (최우선) ── */}
        <HomeReadingWidget readingBooks={readingBooks} onPress={goToLibrary} />

        {/* ── 요약 수치 행 ── */}
        <View style={[styles.summaryRow, { backgroundColor: colors.card }]}>
          <Pressable style={styles.summaryItem} onPress={goToLibrary}>
            <Text style={[styles.summaryNum, { color: colors.primary }]}>{readingBooks.length}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>읽는 중</Text>
          </Pressable>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <Pressable style={styles.summaryItem} onPress={goToStats}>
            <Text style={[styles.summaryNum, { color: colors.text }]}>{finishedCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>완독</Text>
          </Pressable>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <Pressable style={styles.summaryItem} onPress={goToStats}>
            <Text style={[styles.summaryNum, { color: colors.accent }]}>{monthCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>이달 완독</Text>
          </Pressable>
        </View>

        {/* ── 목표 진행 카드 ── */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHead}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {settings.year}년 목표
            </Text>
            <Pressable
              onPress={() => setShareVisible(true)}
              style={[styles.shareBtn, { backgroundColor: colors.primaryDeep }]}
            >
              <Ionicons name="share-outline" size={13} color={colors.primary} />
              <Text style={[styles.shareBtnText, { color: colors.primary }]}>공유</Text>
            </Pressable>
          </View>
          <ProgressSummary current={finishedCount} total={settings.yearGoal} />
        </View>

        {/* ── 최근 완독 ── */}
        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>최근 완독</Text>
          {yearBooks.length > 0 && (
            <Pressable onPress={goToLibrary} style={styles.seeAllRow}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>전체 보기</Text>
              <Ionicons name="chevron-forward" size={13} color={colors.primary} />
            </Pressable>
          )}
        </View>

        {recentFinished.length === 0 ? (
          <EmptyState
            title="아직 완독한 책이 없어요"
            description="책을 다 읽으면 여기에 모입니다."
          />
        ) : (
          <View style={styles.list}>
            {recentFinished.map((book) => (
              <Pressable
                key={book.id}
                onPress={() => router.push(getBookDetailPath(book))}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <BookCard book={book} />
              </Pressable>
            ))}
          </View>
        )}

      </ScrollView>

      <ShareProgressModal
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        year={settings.year}
        current={finishedCount}
        total={settings.yearGoal}
        readingCount={readingBooks.length}
        monthCount={monthCount}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingBottom: 100, gap: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
  },
  greet: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  brand: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    gap: 3,
  },
  summaryNum: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  summaryLabel: { fontSize: 11, fontWeight: '500' },
  summaryDivider: { width: StyleSheet.hairlineWidth, marginVertical: 12 },

  card: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  shareBtnText: { fontSize: 12, fontWeight: '700' },

  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  seeAllRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAll: { fontSize: 13, fontWeight: '600' },

  list: { gap: 10, paddingHorizontal: 20 },
  pressed: { opacity: 0.85 },
});
