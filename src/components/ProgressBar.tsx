import { StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';

interface ProgressBarProps {
  current: number;
  total: number;
  height?: number;
}

export function ProgressBar({ current, total, height = 12 }: ProgressBarProps) {
  const { colors } = useApp();
  const progress = total > 0 ? Math.min(current / total, 1) : 0;

  return (
    <View style={[styles.track, { backgroundColor: colors.border, height, borderRadius: height }]}>
      {progress > 0 && (
        <View
          style={[
            styles.fill,
            {
              width: `${progress * 100}%`,
              backgroundColor: colors.accent,
              borderRadius: height,
              height,
            },
          ]}
        >
          {/* inner highlight shimmer line */}
          <View style={[styles.shimmer, { borderRadius: height }]} />
        </View>
      )}
    </View>
  );
}

export function ProgressSummary({ current, total }: ProgressBarProps) {
  const { colors } = useApp();
  const remaining = Math.max(total - current, 0);
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;
  const done = remaining === 0 && total > 0;

  return (
    <View style={styles.wrapper}>
      {/* 숫자 & 퍼센트 행 */}
      <View style={styles.topRow}>
        <View style={styles.countWrap}>
          <Text style={[styles.count, { color: colors.text }]}>{current}</Text>
          <Text style={[styles.of, { color: colors.textSecondary }]}>/{total}권</Text>
        </View>
        <View
          style={[
            styles.percentBadge,
            {
              backgroundColor: done ? colors.accent : colors.primaryDeep,
              borderColor: done ? colors.accent : colors.primary,
            },
          ]}
        >
          <Text style={[styles.percentText, { color: done ? '#fff' : colors.primary }]}>
            {percent}%
          </Text>
        </View>
      </View>

      {/* 프로그레스 바 */}
      <View style={styles.barWrap}>
        <ProgressBar current={current} total={total} height={14} />
        {/* 마일스톤 점 */}
        {total > 0 && [25, 50, 75].map((mark) => (
          <View
            key={mark}
            style={[
              styles.milestone,
              {
                left: `${mark}%` as any,
                backgroundColor: (current / total) * 100 >= mark ? colors.accent : colors.border,
              },
            ]}
          />
        ))}
      </View>

      {/* 캡션 */}
      <Text style={[styles.caption, { color: done ? colors.accent : colors.textSecondary }]}>
        {done
          ? '🎉 올해 목표를 달성했어요!'
          : remaining === 0
          ? '📖 아직 시작 전이에요'
          : `목표까지 ${remaining}권 남았어요`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1,
  },
  count: {
    fontSize: 44,
    fontWeight: '800',
    lineHeight: 48,
    letterSpacing: -1.5,
  },
  of: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 5,
  },
  percentBadge: {
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  percentText: {
    fontSize: 15,
    fontWeight: '800',
  },

  barWrap: {
    position: 'relative',
  },
  track: {
    overflow: 'hidden',
  },
  fill: {
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  milestone: {
    position: 'absolute',
    top: '50%',
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: -3,
    marginLeft: -3,
  },

  caption: {
    fontSize: 13,
    fontWeight: '500',
  },
});
