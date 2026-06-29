import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { useTabNav } from '../context/TabNavContext';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: { key: string; title: string; icon: IoniconName; iconActive: IoniconName }[] = [
  { key: 'home', title: '홈', icon: 'home-outline', iconActive: 'home' },
  { key: 'library', title: '서재', icon: 'book-outline', iconActive: 'book' },
  { key: 'stats', title: '통계', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
  { key: 'settings', title: '설정', icon: 'settings-outline', iconActive: 'settings' },
];

export function BottomTabBar() {
  const { colors } = useApp();
  const { tabIndex, goToTab } = useTabNav();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {TABS.map((tab, index) => {
        const active = tabIndex === index;
        return (
          <Pressable
            key={tab.key}
            onPress={() => goToTab(index)}
            style={styles.item}
          >
            <View
              style={[
                styles.pillWrap,
                active && { backgroundColor: `${colors.primary}12` },
              ]}
            >
              <Ionicons
                name={active ? tab.iconActive : tab.icon}
                size={21}
                color={active ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: active ? colors.primary : colors.textSecondary,
                    fontWeight: active ? '700' : '500',
                  },
                ]}
              >
                {tab.title}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  pillWrap: {
    alignItems: 'center',
    gap: 3,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    minWidth: 60,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0,
  },
});
