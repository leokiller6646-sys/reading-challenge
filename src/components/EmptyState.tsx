import { StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';

interface EmptyStateProps {
  title: string;
  description: string;
  emoji?: string;
}

export function EmptyState({ title, description, emoji = '📚' }: EmptyStateProps) {
  const { colors } = useApp();

  return (
    <View style={styles.container}>
      <View style={[styles.outerRing, { borderColor: `${colors.primary}18` }]}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primaryDeep }]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 56,
    alignItems: 'center',
    gap: 10,
  },
  outerRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconWrap: {
    width: 74,
    height: 74,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 34,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 270,
  },
});
