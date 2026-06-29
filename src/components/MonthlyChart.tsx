import { StyleSheet, Text, View } from 'react-native';

import { useApp, formatMonthLabel } from '../context/AppContext';

interface MonthlyChartProps {
  counts: number[];
}

const BAR_HEIGHT = 100;

export function MonthlyChart({ counts }: MonthlyChartProps) {
  const { colors } = useApp();
  const max = Math.max(...counts, 1);
  const total = counts.reduce((a, b) => a + b, 0);
  const currentMonth = new Date().getMonth();

  return (
    <View style={styles.wrap}>
      {/* 헤더 */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.totalNum, { color: colors.text }]}>{total}</Text>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>권 완독</Text>
        </View>
        <Text style={[styles.year, { color: colors.textTertiary }]}>
          {new Date().getFullYear()}년
        </Text>
      </View>

      {/* 차트 */}
      <View style={styles.chartArea}>
        {/* 가이드 라인 */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <View
            key={ratio}
            style={[
              styles.guideLine,
              {
                bottom: ratio * BAR_HEIGHT,
                borderColor: colors.border,
              },
            ]}
          />
        ))}

        {/* 바 컬럼들 */}
        {counts.map((count, index) => {
          const isCurrent = index === currentMonth;
          const hasData = count > 0;
          const fillH = hasData ? Math.max((count / max) * BAR_HEIGHT, 10) : 0;
          const barColor = isCurrent ? colors.primary : colors.accent;

          return (
            <View key={index} style={styles.column}>
              {/* 값 레이블 */}
              <Text
                style={[
                  styles.valueLabel,
                  { color: isCurrent ? colors.primary : colors.accent, opacity: hasData ? 1 : 0 },
                ]}
              >
                {count}
              </Text>

              {/* 트랙 */}
              <View
                style={[
                  styles.track,
                  { backgroundColor: colors.separator ?? colors.border },
                ]}
              >
                {/* 채워진 바 */}
                {hasData && (
                  <View
                    style={[
                      styles.bar,
                      {
                        height: fillH,
                        backgroundColor: barColor,
                        opacity: isCurrent ? 1 : 0.65,
                      },
                    ]}
                  >
                    {/* 바 상단 하이라이트 */}
                    <View
                      style={[
                        styles.barHighlight,
                        { backgroundColor: isCurrent ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.25)' },
                      ]}
                    />
                  </View>
                )}
              </View>

              {/* 월 레이블 */}
              <Text
                style={[
                  styles.monthLabel,
                  {
                    color: isCurrent ? colors.primary : colors.textTertiary ?? colors.textSecondary,
                    fontWeight: isCurrent ? '700' : '400',
                  },
                ]}
              >
                {formatMonthLabel(index)}
              </Text>

              {/* 이번달 점 */}
              {isCurrent && (
                <View style={[styles.currentDot, { backgroundColor: colors.primary }]} />
              )}
            </View>
          );
        })}
      </View>

      {/* 범례 */}
      <View style={[styles.legend, { borderTopColor: colors.border }]}>
        <LegendItem color={colors.accent} label="완독" />
        <LegendItem color={colors.primary} label="이번 달" />
      </View>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={legendStyles.row}>
      <View style={[legendStyles.dot, { backgroundColor: color }]} />
      <Text style={legendStyles.text}>{label}</Text>
    </View>
  );
}

const legendStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 12, color: '#9CA3AF' },
});

const styles = StyleSheet.create({
  wrap: { gap: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  totalNum: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  totalLabel: { fontSize: 13, marginTop: 2 },
  year: { fontSize: 13, marginBottom: 4 },

  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: BAR_HEIGHT + 38,
    gap: 4,
    position: 'relative',
    paddingBottom: 26, // 월 레이블 공간
  },
  guideLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    opacity: 0.4,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: BAR_HEIGHT + 38,
    position: 'relative',
  },
  valueLabel: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 13,
    marginBottom: 3,
    textAlign: 'center',
  },
  track: {
    width: '80%',
    height: BAR_HEIGHT,
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  barHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 6,
  },
  monthLabel: {
    position: 'absolute',
    bottom: 0,
    fontSize: 9,
    textAlign: 'center',
  },
  currentDot: {
    position: 'absolute',
    bottom: 14,
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  legend: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
