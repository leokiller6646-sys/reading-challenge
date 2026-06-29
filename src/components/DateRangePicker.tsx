import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarModal } from './CalendarModal';
import { useApp } from '../context/AppContext';
import {
  formatKoreanMonthDay,
  formatReadingPeriod,
  isValidDateRange,
  parseDateOnly,
  toDateOnlyString,
} from '../utils/date';

type PickerTarget = 'start' | 'end' | null;

interface DateRangePickerProps {
  startedAt: string;
  finishedAt?: string;
  readingOnly?: boolean;
  onChangeStartedAt: (value: string) => void;
  onChangeFinishedAt: (value: string) => void;
}

export function DateRangePicker({
  startedAt,
  finishedAt,
  readingOnly = false,
  onChangeStartedAt,
  onChangeFinishedAt,
}: DateRangePickerProps) {
  const { colors } = useApp();
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const isValid = readingOnly
    ? /^\d{4}-\d{2}-\d{2}$/.test(startedAt)
    : isValidDateRange(startedAt, finishedAt);

  function openPicker(target: 'start' | 'end') {
    setPickerTarget(target);
  }

  function applyDate(next: string, target: PickerTarget) {
    if (target === 'start') {
      onChangeStartedAt(next);
      if (parseDateOnly(next).getTime() > parseDateOnly(finishedAt).getTime()) {
        onChangeFinishedAt(next);
      }
      return;
    }

    if (target === 'end' && finishedAt) {
      onChangeFinishedAt(next);
      if (parseDateOnly(startedAt).getTime() > parseDateOnly(next).getTime()) {
        onChangeStartedAt(next);
      }
    }
  }

  const pickerValue = pickerTarget === 'start' ? startedAt : finishedAt ?? startedAt;
  const pickerTitle = pickerTarget === 'start' ? '시작일 선택' : '완독일 선택';

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: colors.card,
            borderColor: isValid ? colors.border : colors.danger,
          },
        ]}
      >
        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>독서 기간</Text>
        <Text style={[styles.summaryValue, { color: colors.text }]}>
          {readingOnly
            ? formatReadingPeriod(startedAt, undefined, 'reading')
            : formatReadingPeriod(startedAt, finishedAt, 'finished')}
        </Text>
      </View>

      <View style={styles.row}>
        <DateButton
          label={readingOnly ? '시작일' : '시작일'}
          value={formatKoreanMonthDay(startedAt)}
          onPress={() => openPicker('start')}
        />
        {!readingOnly ? (
          <>
            <Text style={[styles.tilde, { color: colors.textSecondary }]}>~</Text>
            <DateButton
              label="완독일"
              value={formatKoreanMonthDay(finishedAt ?? startedAt)}
              onPress={() => openPicker('end')}
            />
          </>
        ) : null}
      </View>

      {!isValid ? (
        <Text style={[styles.error, { color: colors.danger }]}>
          시작일은 완독일보다 늦을 수 없어요.
        </Text>
      ) : null}

      <CalendarModal
        visible={pickerTarget !== null}
        title={pickerTitle}
        value={pickerValue}
        onClose={() => setPickerTarget(null)}
        onSelect={(next) => {
          if (pickerTarget) {
            applyDate(next, pickerTarget);
          }
          setPickerTarget(null);
        }}
      />
    </View>
  );
}

function DateButton({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  const { colors } = useApp();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.dateValue, { color: colors.text }]}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 10 },
  summaryCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  summaryLabel: { fontSize: 13, fontWeight: '600' },
  summaryValue: { fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tilde: { fontSize: 18, fontWeight: '700' },
  dateButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  dateLabel: { fontSize: 12, fontWeight: '600' },
  dateValue: { fontSize: 16, fontWeight: '700' },
  error: { fontSize: 13 },
});
