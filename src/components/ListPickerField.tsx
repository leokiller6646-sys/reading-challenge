import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';

export interface ListPickerOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

interface ListPickerFieldProps<T extends string> {
  label: string;
  value: T;
  options: ListPickerOption<T>[];
  onChange: (value: T) => void;
}

export function ListPickerField<T extends string>({
  label,
  value,
  options,
  onChange,
}: ListPickerFieldProps<T>) {
  const { colors } = useApp();
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value) ?? options[0];

  function handleSelect(next: T) {
    onChange(next);
    setOpen(false);
  }

  return (
    <>
      <View style={styles.field}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Pressable
          onPress={() => setOpen(true)}
          style={[
            styles.trigger,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.triggerText, { color: colors.text }]}>{selected.label}</Text>
          <Text style={[styles.chevron, { color: colors.textSecondary }]}>▼</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.card }]}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={[styles.sheetTitle, { color: colors.text }]}>{label}</Text>
            {options.map((option, index) => {
              const active = option.value === value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelect(option.value)}
                  style={[
                    styles.option,
                    index < options.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.optionText}>
                    <Text
                      style={[
                        styles.optionLabel,
                        { color: active ? colors.primary : colors.text },
                      ]}
                    >
                      {option.label}
                    </Text>
                    {option.description ? (
                      <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                        {option.description}
                      </Text>
                    ) : null}
                  </View>
                  {active ? (
                    <Text style={[styles.check, { color: colors.primary }]}>✓</Text>
                  ) : null}
                </Pressable>
              );
            })}
            <Pressable onPress={() => setOpen(false)} style={styles.cancelButton}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>닫기</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: { fontSize: 15, fontWeight: '600' },
  chevron: { fontSize: 11, marginTop: 2 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
    padding: 20,
  },
  sheet: {
    borderRadius: 20,
    paddingTop: 20,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  optionText: { flex: 1, gap: 2, paddingRight: 12 },
  optionLabel: { fontSize: 16, fontWeight: '600' },
  optionDescription: { fontSize: 13, lineHeight: 18 },
  check: { fontSize: 18, fontWeight: '700' },
  cancelButton: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
  cancelText: { fontSize: 15, fontWeight: '600' },
});
