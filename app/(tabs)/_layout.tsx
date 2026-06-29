import { ScrollView, StyleSheet, View } from 'react-native';

import { BottomTabBar } from '../../src/components/BottomTabBar';
import { BannerAdBar } from '../../src/components/BannerAdBar';
import HomeScreen from '../../src/screens/HomeScreen';
import LibraryScreen from '../../src/screens/LibraryScreen';
import SettingsScreen from '../../src/screens/SettingsScreen';
import StatsScreen from '../../src/screens/StatsScreen';
import { useTabNav } from '../../src/context/TabNavContext';

function SwipeableTabs() {
  const { scrollRef, pageWidth, onPageChange } = useTabNav();

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        nestedScrollEnabled
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
          onPageChange(index);
        }}
        style={styles.pager}
        contentContainerStyle={styles.pagerContent}
      >
        <View style={[styles.page, { width: pageWidth }]} collapsable={false}>
          <HomeScreen />
        </View>
        <View style={[styles.page, { width: pageWidth }]} collapsable={false}>
          <LibraryScreen />
        </View>
        <View style={[styles.page, { width: pageWidth }]} collapsable={false}>
          <StatsScreen />
        </View>
        <View style={[styles.page, { width: pageWidth }]} collapsable={false}>
          <SettingsScreen />
        </View>
      </ScrollView>
      <BannerAdBar />
      <BottomTabBar />
    </View>
  );
}

export default function TabsLayout() {
  return <SwipeableTabs />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pager: { flex: 1 },
  pagerContent: { flexGrow: 1 },
  page: { flex: 1 },
});
