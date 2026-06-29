import { useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  useForeground,
} from 'react-native-google-mobile-ads';

import { getBannerAdUnitId } from '../config/ads';

export default function BannerAdNative() {
  const bannerRef = useRef<BannerAd>(null);
  const unitId = getBannerAdUnitId();

  useForeground(() => {
    if (Platform.OS === 'ios') {
      bannerRef.current?.load();
    }
  });

  if (!unitId) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <BannerAd
        ref={bannerRef}
        unitId={getBannerAdUnitId()}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: false,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});
