import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { EmptyState } from '../components/EmptyState';
import { MonthlyChart } from '../components/MonthlyChart';
import { StarRating } from '../components/StarRating';
import { getMonthlyCounts, useApp } from '../context/AppContext';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export default function StatsScreen() {
  const { colors, settings, yearBooks, books } = useApp();
  const currentYear = new Date().getFullYear();
  const [chartYear, setChartYear] = useState(settings.year);

  // 상단 스탯 카드 — settings.year 기준 (목표 달성 추적)
  const finishedBooks = yearBooks.filter((b) => b.status === 'finished');
  const ratedBooks = yearBooks.filter((book) => book.rating);
  const averageRating =
    ratedBooks.length > 0
      ? ratedBooks.reduce((sum, book) => sum + (book.rating ?? 0), 0) / ratedBooks.length
      : 0;
  const percent =
    settings.yearGoal > 0 ? Math.round((finishedBooks.length / settings.yearGoal) * 100) : 0;

  // 월별 차트 — chartYear 기준 (독립적으로 연도 변경 가능)
  const monthlyCounts = getMonthlyCounts(books, chartYear);
  const chartEmpty = monthlyCounts.every((c) => c === 0);

  const bestMonth = (() => {
    const maxVal = Math.max(...monthlyCounts);
    if (maxVal === 0) return null;
    const idx = monthlyCounts.indexOf(maxVal);
    return { month: idx + 1, count: maxVal };
  })();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 헤더 */}
        <View>
          <Text style={[styles.title, { color: colors.text }]}>통계</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {settings.year}년 독서 기록을 한눈에
          </Text>
        </View>

        {yearBooks.length === 0 ? (
          <EmptyState
            title="아직 통계가 없어요"
            description="책을 기록하면 월별 완독 수와 평균 별점이 표시됩니다."
          />
        ) : (
          <>
            {/* 3개 요약 카드 */}
            <View style={styles.statRow}>
              <StatCard
                icon="checkmark-circle"
                label="완독"
                value={`${finishedBooks.length}`}
                unit="권"
                color={colors.primary}
                bg={`${colors.primary}12`}
                colors={colors}
              />
              <StatCard
                icon="flag"
                label="목표"
                value={`${settings.yearGoal}`}
                unit="권"
                color={colors.textSecondary}
                bg={colors.border}
                colors={colors}
              />
              <StatCard
                icon="trophy"
                label="달성률"
                value={`${percent}`}
                unit="%"
                color={percent >= 100 ? colors.accent : colors.primary}
                bg={percent >= 100 ? `${colors.accent}18` : `${colors.primary}12`}
                colors={colors}
              />
            </View>

            {/* 월별 차트 */}
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              {/* 카드 헤더: 제목 + 연도 선택기 */}
              <View style={styles.cardTitleRow}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>월별 완독</Text>
                <View style={styles.yearSelector}>
                  <Pressable
                    onPress={() => setChartYear((y) => y - 1)}
                    style={styles.yearArrow}
                    hitSlop={8}
                  >
                    <Ionicons name="chevron-back" size={18} color={colors.primary} />
                  </Pressable>
                  <Text style={[styles.yearText, { color: colors.text }]}>{chartYear}년</Text>
                  <Pressable
                    onPress={() => setChartYear((y) => y + 1)}
                    style={styles.yearArrow}
                    hitSlop={8}
                    disabled={chartYear >= currentYear}
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={chartYear >= currentYear ? colors.border : colors.primary}
                    />
                  </Pressable>
                </View>
              </View>

              {/* 베스트 달 (차트 연도 기준) */}
              {bestMonth && (
                <View style={[styles.highlightCard, { backgroundColor: colors.primaryDeep }]}>
                  <View style={styles.highlightLeft}>
                    <Ionicons name="star" size={18} color={colors.primary} />
                    <View>
                      <Text style={[styles.highlightLabel, { color: colors.textSecondary }]}>
                        가장 많이 읽은 달
                      </Text>
                      <Text style={[styles.highlightValue, { color: colors.text }]}>
                        {bestMonth.month}월 · {bestMonth.count}권
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.highlightEmoji}>🏆</Text>
                </View>
              )}

              {chartEmpty ? (
                <View style={[styles.emptyChartWrap, { backgroundColor: colors.background }]}>
                  <Text style={styles.emptyChartIcon}>📭</Text>
                  <Text style={[styles.emptyChart, { color: colors.textSecondary }]}>
                    {chartYear}년 완독 기록이 없어요
                  </Text>
                </View>
              ) : (
                <MonthlyChart counts={monthlyCounts} />
              )}
            </View>

            {/* 평균 별점 */}
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <View style={styles.cardTitleRow}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>평균 별점</Text>
                {ratedBooks.length > 0 && (
                  <View style={[styles.countBadge, { backgroundColor: colors.border }]}>
                    <Text style={[styles.countBadgeText, { color: colors.textSecondary }]}>
                      {ratedBooks.length}권 평가
                    </Text>
                  </View>
                )}
              </View>
              {ratedBooks.length > 0 ? (
                <View style={styles.ratingRow}>
                  <View style={styles.ratingNumWrap}>
                    <Text style={[styles.ratingValue, { color: colors.text }]}>
                      {averageRating.toFixed(1)}
                    </Text>
                    <Text style={[styles.ratingMax, { color: colors.textSecondary }]}>/5</Text>
                  </View>
                  <View style={styles.ratingRight}>
                    <StarRating value={Math.round(averageRating)} size={26} />
                    <Text style={[styles.ratingHint, { color: colors.textSecondary }]}>
                      {averageRating >= 4.5
                        ? '훌륭한 독서 취향이에요!'
                        : averageRating >= 3.5
                        ? '좋은 책들을 읽고 있어요'
                        : '더 좋은 책을 찾아봐요'}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={[styles.emptyRatingWrap, { backgroundColor: colors.background }]}>
                  <Text style={styles.emptyRatingIcon}>⭐</Text>
                  <Text style={[styles.emptyRating, { color: colors.textSecondary }]}>
                    완독 후 별점을 남겨보세요
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  label,
  value,
  unit,
  color,
  bg,
  colors,
}: {
  icon: IoniconName;
  label: string;
  value: string;
  unit: string;
  color: string;
  bg: string;
  colors: ReturnType<typeof useApp>['colors'];
}) {
  return (
    <View style={[statStyles.card, { backgroundColor: colors.card }]}>
      <View style={[statStyles.iconWrap, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={statStyles.numRow}>
        <Text style={[statStyles.value, { color }]}>{value}</Text>
        <Text style={[statStyles.unit, { color: colors.textSecondary }]}>{unit}</Text>
      </View>
      <Text style={[statStyles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  numRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  value: { fontSize: 26, fontWeight: '800', lineHeight: 30, letterSpacing: -0.5 },
  unit: { fontSize: 12, fontWeight: '600', marginBottom: 3 },
  label: { fontSize: 12, fontWeight: '500' },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, gap: 20, paddingBottom: 40 },

  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 3 },

  statRow: { flexDirection: 'row', gap: 12 },

  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  yearArrow: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  yearText: { fontSize: 15, fontWeight: '700', minWidth: 52, textAlign: 'center' },

  highlightCard: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  highlightLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  highlightLabel: { fontSize: 11, fontWeight: '500', marginBottom: 2 },
  highlightValue: { fontSize: 16, fontWeight: '800' },
  highlightEmoji: { fontSize: 24 },

  emptyChartWrap: {
    borderRadius: 12,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyChartIcon: { fontSize: 28 },
  emptyChart: { fontSize: 14 },

  card: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  countBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countBadgeText: { fontSize: 12, fontWeight: '600' },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  ratingNumWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  ratingValue: { fontSize: 52, fontWeight: '900', letterSpacing: -2, lineHeight: 56 },
  ratingMax: { fontSize: 18, fontWeight: '500', marginBottom: 10 },
  ratingRight: { gap: 6 },
  ratingHint: { fontSize: 12 },

  emptyRatingWrap: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  emptyRatingIcon: { fontSize: 32 },
  emptyRating: { fontSize: 14, textAlign: 'center' },
});
