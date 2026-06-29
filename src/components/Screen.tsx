import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useApp } from '../context/AppContext';

export function Screen({ children }: { children: React.ReactNode }) {
  const { colors } = useApp();

  return <View style={[styles.screen, { backgroundColor: colors.background }]}>{children}</View>;
}

export function LoadingScreen() {
  const { colors } = useApp();

  return (
    <View style={[styles.loading, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
