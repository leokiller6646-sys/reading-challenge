import { useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressShareCard } from './ShareCard';
import { SHARE_CARD_THEMES, type ShareCardThemeId } from './shareCardThemes';
import { shareCapturedCard } from '../utils/share';

interface ShareProgressModalProps {
  visible: boolean;
  onClose: () => void;
  year: number;
  current: number;
  total: number;
  readingCount: number;
  monthCount: number;
  colors: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    primary: string;
    border: string;
  };
}

export function ShareProgressModal({
  visible,
  onClose,
  year,
  current,
  total,
  readingCount,
  monthCount,
  colors,
}: ShareProgressModalProps) {
  const [themeId, setThemeId] = useState<ShareCardThemeId>('forest');
  const [sharing, setSharing] = useState(false);
  const shareRef = useRef<View>(null);

  async function handleShare() {
    try {
      setSharing(true);
      await shareCapturedCard(
        shareRef,
        `북로그 | ${year}년 ${current}/${total}권 달성 중`,
      );
    } catch {
      Alert.alert('공유 실패', '공유 카드를 만들지 못했어요.');
    } finally {
      setSharing(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={[styles.close, { color: colors.textSecondary }]}>닫기</Text>
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>진행률 공유 카드</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            마음에 드는 테마를 고르고 카드를 공유해 보세요
          </Text>

          <View style={styles.previewWrap}>
            <View style={styles.previewShadow}>
              <ProgressShareCard
                year={year}
                current={current}
                total={total}
                themeId={themeId}
                readingCount={readingCount}
                monthCount={monthCount}
              />
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.text }]}>카드 테마</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.themeRow}
          >
            {SHARE_CARD_THEMES.map((theme) => {
              const active = theme.id === themeId;
              return (
                <Pressable
                  key={theme.id}
                  onPress={() => setThemeId(theme.id)}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: active ? theme.accent : colors.card,
                      borderColor: active ? theme.accent : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.themeEmoji}>{theme.emoji}</Text>
                  <Text
                    style={[
                      styles.themeLabel,
                      { color: active ? theme.badgeText : colors.text },
                    ]}
                  >
                    {theme.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {Platform.OS === 'web' ? (
            <Text style={[styles.webHint, { color: colors.textSecondary }]}>
              웹에서는 카드를 캡처하거나, 공유 버튼으로 텍스트를 보낼 수 있어요.
            </Text>
          ) : null}

          <Pressable
            onPress={handleShare}
            disabled={sharing}
            style={[
              styles.shareButton,
              { backgroundColor: colors.primary, opacity: sharing ? 0.6 : 1 },
            ]}
          >
            <Text style={styles.shareButtonText}>
              {sharing ? '만드는 중...' : '이 카드 공유하기'}
            </Text>
          </Pressable>
        </ScrollView>

        <View style={styles.hiddenCapture} pointerEvents="none">
          <ProgressShareCard
            ref={shareRef}
            year={year}
            current={current}
            total={total}
            themeId={themeId}
            readingCount={readingCount}
            monthCount={monthCount}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  close: { fontSize: 16 },
  title: { fontSize: 17, fontWeight: '700' },
  headerSpacer: { width: 40 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  previewWrap: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  previewShadow: {
    borderRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  themeRow: {
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  themeChip: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
    minWidth: 72,
  },
  themeEmoji: { fontSize: 20 },
  themeLabel: { fontSize: 12, fontWeight: '700' },
  webHint: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  shareButton: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  shareButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  hiddenCapture: {
    position: 'absolute',
    left: -9999,
    top: 0,
  },
});
