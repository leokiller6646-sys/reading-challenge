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
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookShareCard } from './ShareCard';
import { SHARE_CARD_THEMES, type ShareCardThemeId } from './shareCardThemes';
import { useApp } from '../context/AppContext';
import type { Book } from '../types';
import { shareCapturedCard } from '../utils/share';

interface BookShareModalProps {
  visible: boolean;
  book: Book;
  onClose: () => void;
}

export function BookShareModal({ visible, book, onClose }: BookShareModalProps) {
  const { colors } = useApp();
  const cardRef = useRef<View>(null);
  const [selectedTheme, setSelectedTheme] = useState<ShareCardThemeId>('forest');
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      await shareCapturedCard(cardRef, `📚 ${book.title} — 북로그`);
    } catch {
      Alert.alert('공유 실패', '공유 카드를 만들지 못했어요.\n잠시 후 다시 시도해 주세요.');
    } finally {
      setSharing(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <SafeAreaView
        style={[styles.sheet, { backgroundColor: colors.card }]}
        edges={['bottom']}
      >
        {/* 핸들 + 헤더 */}
        <View style={styles.sheetHeader}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.titleRow}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>공유 카드 만들기</Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>
          <Text style={[styles.sheetSub, { color: colors.textSecondary }]}>
            테마를 고르고 카드를 공유해 보세요
          </Text>
        </View>

        {/* 카드 미리보기 */}
        <View style={styles.previewArea}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardScroll}
          >
            <BookShareCard ref={cardRef} book={book} themeId={selectedTheme} />
          </ScrollView>
        </View>

        {/* 테마 선택 */}
        <View>
          <Text style={[styles.themeLabel, { color: colors.textSecondary }]}>테마 선택</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.themeScroll}
          >
            {SHARE_CARD_THEMES.map((theme) => {
              const active = selectedTheme === theme.id;
              return (
                <Pressable
                  key={theme.id}
                  onPress={() => setSelectedTheme(theme.id)}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.themeEmoji}>{theme.emoji}</Text>
                  <Text
                    style={[
                      styles.themeChipText,
                      { color: active ? '#fff' : colors.textSecondary },
                    ]}
                  >
                    {theme.label}
                  </Text>
                  {active && (
                    <Ionicons name="checkmark" size={13} color="#fff" />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* 공유 버튼 */}
        <View style={styles.actionRow}>
          {Platform.OS !== 'web' && (
            <Text style={[styles.tip, { color: colors.textSecondary }]}>
              💡 이미지로 저장되어 공유됩니다
            </Text>
          )}
          <Pressable
            onPress={handleShare}
            disabled={sharing}
            style={({ pressed }) => [
              styles.shareBtn,
              { backgroundColor: colors.primary, opacity: sharing || pressed ? 0.75 : 1 },
            ]}
          >
            <Ionicons name="share-outline" size={18} color="#fff" />
            <Text style={styles.shareBtnText}>
              {sharing ? '공유 중...' : '이 카드로 공유하기'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 30,
    gap: 16,
  },

  sheetHeader: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 6,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingTop: 4,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  sheetSub: {
    fontSize: 13,
    alignSelf: 'flex-start',
    marginTop: -2,
  },

  previewArea: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  cardScroll: {
    paddingHorizontal: 20,
  },

  themeLabel: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  themeScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  themeEmoji: { fontSize: 15 },
  themeChipText: { fontSize: 14, fontWeight: '600' },

  actionRow: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 8,
  },
  tip: {
    fontSize: 12,
    textAlign: 'center',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 16,
  },
  shareBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
