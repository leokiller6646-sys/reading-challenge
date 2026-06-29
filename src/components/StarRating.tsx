import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';

interface StarRatingProps {
  value: number;
  size?: number;
}

export function StarRating({ value, size = 18 }: StarRatingProps) {
  const { colors } = useApp();

  return (
    <View style={styles.row}>
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < value;
        return (
          <Text
            key={index}
            style={{
              fontSize: size,
              color: filled ? colors.star : colors.border,
            }}
          >
            ★
          </Text>
        );
      })}
    </View>
  );
}

interface StarRatingInputProps {
  value?: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({ value = 0, onChange }: StarRatingInputProps) {
  const { colors } = useApp();

  return (
    <View style={styles.row}>
      {Array.from({ length: 5 }, (_, index) => {
        const starValue = index + 1;
        const filled = starValue <= value;
        return (
          <Pressable key={starValue} onPress={() => onChange(starValue)} hitSlop={8}>
            <Text
              style={{
                fontSize: 32,
                color: filled ? colors.star : colors.border,
              }}
            >
              ★
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 4,
  },
});
