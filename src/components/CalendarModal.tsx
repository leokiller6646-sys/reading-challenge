import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';
import { parseDateOnly, toDateOnlyString } from '../utils/date';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

interface CalendarModalProps {
  visible: boolean;
  title: string;
  value: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}

export function CalendarModal({ visible, title, value, onClose, onSelect }: CalendarModalProps) {
  const { colors } = useApp();
  const initial = parseDateOnly(value);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const cells = useMemo(() => buildMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const date = parseDateOnly(value);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
  }, [visible, value]);

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleSelect(day: number) {
    const selected = new Date(viewYear, viewMonth, day);
    onSelect(toDateOnlyString(selected));
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.card, { backgroundColor: colors.card }]}
          onPress={(event) => event.stopPropagation()}
        >
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

          <View style={styles.monthRow}>
            <Pressable onPress={() => shiftMonth(-1)} style={styles.navButton}>
              <Text style={[styles.navText, { color: colors.primary }]}>{'<'}</Text>
            </Pressable>
            <Text style={[styles.monthLabel, { color: colors.text }]}>
              {viewYear}년 {viewMonth + 1}월
            </Text>
            <Pressable onPress={() => shiftMonth(1)} style={styles.navButton}>
              <Text style={[styles.navText, { color: colors.primary }]}>{'>'}</Text>
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={[styles.weekday, { color: colors.textSecondary }]}>
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((cell, index) => {
              if (cell === null) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }

              const cellValue = toDateOnlyString(new Date(viewYear, viewMonth, cell));
              const selected = cellValue === value.slice(0, 10);
              const isToday = cellValue === toDateOnlyString(new Date());

              return (
                <Pressable
                  key={cellValue}
                  onPress={() => handleSelect(cell)}
                  style={[
                    styles.dayCell,
                    selected && { backgroundColor: colors.primary },
                    !selected && isToday && { borderColor: colors.primary, borderWidth: 1 },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: selected ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {cell}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={[styles.closeText, { color: colors.textSecondary }]}>닫기</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function buildMonthCells(year: number, month: number): Array<number | null> {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: firstDay }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 22,
    fontWeight: '700',
  },
  monthLabel: {
    fontSize: 17,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  dayText: {
    fontSize: 15,
    fontWeight: '600',
  },
  closeButton: {
    alignItems: 'center',
    paddingTop: 4,
  },
  closeText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
