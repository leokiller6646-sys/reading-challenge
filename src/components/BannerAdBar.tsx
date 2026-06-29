import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useEffect, useState, type ComponentType } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/AppContext';
import { usePremium } from '../context/PremiumContext';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function BannerAdBar() {
  const { colors } = useApp();
  const { isPremium } = usePremium();
  const [NativeBanner, setNativeBanner] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web' || isExpoGo) {
      return;
    }

    import('./BannerAdNative')
      .then((module) => setNativeBanner(() => module.default))
      .catch(() => undefined);
  }, []);

  if (Platform.OS === 'web' || isPremium) {
    return null;
  }

  if (isExpoGo) {
    if (!__DEV__) {
      return null;
    }

    return (
      <View style={[styles.placeholder, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
          배너 광고 · 앱 빌드 후 표시
        </Text>
      </View>
    );
  }

  if (!NativeBanner) {
    return null;
  }

  return <NativeBanner />;
}

const styles = StyleSheet.create({
  placeholder: {
    borderTopWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
