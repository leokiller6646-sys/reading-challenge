import { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookShareModal } from '../src/components/BookShareModal';
import { StarRating, StarRatingInput } from '../src/components/StarRating';
import { useApp } from '../src/context/AppContext';
import { getBookCoverUri } from '../src/utils/bookCover';
import { formatReadingPeriod, todayDateOnlyString } from '../src/utils/date';

export default function BookDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, getBook, updateBookImpression, updateBookRating, markBookFinished, deleteBook } = useApp();
  const book = params.id ? getBook(params.id) : undefined;
  const coverUri = book ? getBookCoverUri(book) : undefined;

  const [impression, setImpression] = useState('');
  const [saving, setSaving] = useState(false);
  const [ratingSheetVisible, setRatingSheetVisible] = useState(false);
  const [pendingRating, setPendingRating] = useState(0);
  const [editRatingVisible, setEditRatingVisible] = useState(false);
  const [pendingEditRating, setPendingEditRating] = useState(0);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);

  useEffect(() => {
    if (book) setImpression(book.impression ?? '');
  }, [book]);

  if (!book) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.missing}>
          <Text style={[styles.missingText, { color: colors.textSecondary }]}>책을 찾을 수 없어요.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={[styles.backLink, { color: colors.primary }]}>돌아가기</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  async function handleSave() {
    if (!book || saving) return;
    setSaving(true);
    await updateBookImpression(book.id, impression);
    setSaving(false);
    router.back();
  }

  function handleShareBook() {
    setShareModalVisible(true);
  }

  function handleMarkFinished() {
    setPendingRating(0);
    setRatingSheetVisible(true);
  }

  async function confirmMarkFinished(rating: number) {
    setRatingSheetVisible(false);
    await markBookFinished(book.id, todayDateOnlyString(), rating > 0 ? rating : undefined);
    router.back();
  }

  function handleEditRating() {
    setPendingEditRating(book.rating ?? 0);
    setEditRatingVisible(true);
  }

  async function confirmEditRating() {
    setEditRatingVisible(false);
    await updateBookRating(book.id, pendingEditRating > 0 ? pendingEditRating : undefined);
  }

  async function confirmDelete() {
    setDeleteConfirmVisible(false);
    await deleteBook(book.id);
    router.back();
  }

  const isReading = book.status === 'reading';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* 헤더 */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} style={styles.headerBtn}>
            <Ionicons name="chevron-down" size={24} color={colors.textSecondary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {isReading ? '읽는 중' : '독서 기록'}
          </Text>
          <Pressable
            onPress={() => router.push({ pathname: '/book-form', params: { id: book.id } })}
            style={styles.headerBtn}
          >
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* 책 정보 카드 */}
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <View style={styles.infoRow}>
              {coverUri ? (
                <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
              ) : (
                <View style={[styles.coverPlaceholder, { backgroundColor: colors.primaryDeep }]}>
                  <Text style={styles.coverEmoji}>📚</Text>
                </View>
              )}

              <View style={styles.infoText}>
                <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={3}>{book.title}</Text>
                {book.author ? (
                  <Text style={[styles.bookMeta, { color: colors.textSecondary }]}>{book.author}</Text>
                ) : null}
                {book.publisher ? (
                  <Text style={[styles.bookMeta, { color: colors.textSecondary }]}>{book.publisher}</Text>
                ) : null}
              </View>
            </View>

            <View style={[styles.metaBar, { borderTopColor: colors.border }]}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {formatReadingPeriod(book.startedAt, book.finishedAt, book.status)}
                </Text>
              </View>
              {!isReading ? (
                <Pressable onPress={handleEditRating} style={styles.ratingEditBtn}>
                  {book.rating ? (
                    <>
                      <StarRating value={book.rating} size={15} />
                      <Ionicons name="pencil-outline" size={13} color={colors.textSecondary} style={{ marginLeft: 4 }} />
                    </>
                  ) : (
                    <>
                      <Ionicons name="star-outline" size={14} color={colors.textSecondary} />
                      <Text style={[styles.ratingAddText, { color: colors.textSecondary }]}>별점 추가</Text>
                    </>
                  )}
                </Pressable>
              ) : null}
            </View>

            {book.review ? (
              <Text style={[styles.reviewText, { color: colors.textSecondary }]}>{book.review}</Text>
            ) : null}

            {/* 공유 버튼 (완독된 책) */}
            {!isReading ? (
              <Pressable
                onPress={handleShareBook}
                style={[styles.shareBtn, { backgroundColor: colors.primaryDeep }]}
              >
                <Ionicons name="share-outline" size={16} color={colors.primary} />
                <Text style={[styles.shareBtnText, { color: colors.primary }]}>공유 카드 만들기</Text>
              </Pressable>
            ) : null}

            {/* 읽는 중 액션 */}
            {isReading ? (
              <View style={styles.readingActions}>
                <Pressable
                  onPress={handleMarkFinished}
                  style={[styles.finishBtn, { backgroundColor: colors.primary }]}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                  <Text style={styles.finishBtnText}>완독 처리하기</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDeleteConfirmVisible(true)}
                  style={styles.deleteLink}
                >
                  <Text style={[styles.deleteLinkText, { color: colors.danger }]}>삭제</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {/* 감상문 (완독된 책) */}
          {!isReading ? (
            <View style={[styles.impressionCard, { backgroundColor: colors.card }]}>
              <View style={styles.impressionHeader}>
                <Ionicons name="pencil-outline" size={18} color={colors.primary} />
                <Text style={[styles.impressionLabel, { color: colors.text }]}>독서 감상문</Text>
              </View>
              <Text style={[styles.impressionHint, { color: colors.textSecondary }]}>
                읽고 난 뒤 떠오른 생각, 인상 깊었던 장면을 자유롭게 적어보세요.
              </Text>
              <TextInput
                value={impression}
                onChangeText={setImpression}
                placeholder="이 책을 읽고 나서..."
                placeholderTextColor={colors.textSecondary}
                multiline
                textAlignVertical="top"
                style={[
                  styles.textarea,
                  { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                ]}
              />
              <Pressable
                onPress={handleSave}
                disabled={saving}
                style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: saving ? 0.6 : 1 }]}
              >
                <Text style={styles.saveBtnText}>{saving ? '저장 중...' : '감상문 저장'}</Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>

      </KeyboardAvoidingView>

      {/* 공유 카드 모달 */}
      {shareModalVisible && (
        <BookShareModal
          visible={shareModalVisible}
          book={book}
          onClose={() => setShareModalVisible(false)}
        />
      )}

      {/* 삭제 확인 모달 */}
      {deleteConfirmVisible && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setDeleteConfirmVisible(false)}>
          <Pressable style={styles.backdrop} onPress={() => setDeleteConfirmVisible(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>책을 삭제할까요?</Text>
            <Text style={[styles.sheetMsg, { color: colors.textSecondary }]}>
              독서 기록이 모두 사라지고 복구할 수 없어요.
            </Text>
            <Pressable style={[styles.sheetConfirmBtn, { backgroundColor: colors.danger }]} onPress={confirmDelete}>
              <Text style={styles.sheetConfirmText}>삭제하기</Text>
            </Pressable>
            <Pressable style={styles.sheetCancelBtn} onPress={() => setDeleteConfirmVisible(false)}>
              <Text style={[styles.sheetCancelText, { color: colors.textSecondary }]}>취소</Text>
            </Pressable>
          </View>
        </Modal>
      )}

      {/* 별점 수정 바텀시트 */}
      {editRatingVisible && (
        <Modal visible transparent animationType="slide" onRequestClose={() => setEditRatingVisible(false)}>
          <Pressable style={styles.backdrop} onPress={() => setEditRatingVisible(false)} />
          <SafeAreaView style={[styles.ratingSheet, { backgroundColor: colors.card }]} edges={['bottom']}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>별점 수정</Text>
            <Text style={[styles.sheetBookName, { color: colors.textSecondary }]} numberOfLines={1}>
              {book.title}
            </Text>
            <View style={styles.starsRow}>
              <StarRatingInput value={pendingEditRating} onChange={setPendingEditRating} />
            </View>
            <Text style={[styles.ratingLabel, { color: pendingEditRating > 0 ? colors.primary : colors.textSecondary }]}>
              {pendingEditRating > 0
                ? ['', '별로였어요', '그저 그랬어요', '괜찮았어요', '좋았어요', '최고였어요'][pendingEditRating]
                : '별을 눌러 평점을 매겨보세요'}
            </Text>
            <Pressable
              style={[styles.sheetConfirmBtn, { backgroundColor: colors.primary }]}
              onPress={confirmEditRating}
            >
              <Text style={styles.sheetConfirmText}>
                {pendingEditRating > 0 ? `★${pendingEditRating}점으로 저장` : '별점 없이 저장'}
              </Text>
            </Pressable>
            <Pressable style={styles.sheetCancelBtn} onPress={() => setEditRatingVisible(false)}>
              <Text style={[styles.sheetCancelText, { color: colors.textSecondary }]}>취소</Text>
            </Pressable>
          </SafeAreaView>
        </Modal>
      )}

      {/* 별점 바텀시트 */}
      {ratingSheetVisible && (
        <Modal visible transparent animationType="slide" onRequestClose={() => setRatingSheetVisible(false)}>
          <Pressable style={styles.backdrop} onPress={() => setRatingSheetVisible(false)} />
          <SafeAreaView style={[styles.ratingSheet, { backgroundColor: colors.card }]} edges={['bottom']}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>이 책은 몇 점이었나요?</Text>
            <Text style={[styles.sheetBookName, { color: colors.textSecondary }]} numberOfLines={1}>
              {book.title}
            </Text>
            <View style={styles.starsRow}>
              <StarRatingInput value={pendingRating} onChange={setPendingRating} />
            </View>
            <Text style={[styles.ratingLabel, { color: pendingRating > 0 ? colors.primary : colors.textSecondary }]}>
              {pendingRating > 0
                ? ['', '별로였어요', '그저 그랬어요', '괜찮았어요', '좋았어요', '최고였어요'][pendingRating]
                : '별을 눌러 평점을 매겨보세요'}
            </Text>
            <Pressable
              style={[styles.sheetConfirmBtn, { backgroundColor: colors.primary }]}
              onPress={() => confirmMarkFinished(pendingRating)}
            >
              <Text style={styles.sheetConfirmText}>
                {pendingRating > 0 ? `★${pendingRating}점으로 완독하기` : '별점 없이 완독하기'}
              </Text>
            </Pressable>
            <Pressable style={styles.sheetCancelBtn} onPress={() => setRatingSheetVisible(false)}>
              <Text style={[styles.sheetCancelText, { color: colors.textSecondary }]}>취소</Text>
            </Pressable>
          </SafeAreaView>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },

  content: { padding: 20, gap: 16, paddingBottom: 40 },

  infoCard: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  infoRow: { flexDirection: 'row', gap: 14 },
  cover: { width: 80, height: 120, borderRadius: 12, backgroundColor: '#E5E7EB' },
  coverPlaceholder: {
    width: 80,
    height: 120,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEmoji: { fontSize: 32 },
  infoText: { flex: 1, gap: 6, justifyContent: 'center' },
  bookTitle: { fontSize: 20, fontWeight: '800', lineHeight: 28 },
  bookMeta: { fontSize: 14 },

  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13 },

  reviewText: { fontSize: 14, lineHeight: 20 },

  ratingEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  ratingAddText: { fontSize: 13, marginLeft: 4 },

  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
  },
  shareBtnText: { fontSize: 14, fontWeight: '700' },

  readingActions: { gap: 8 },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
  },
  finishBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  deleteLink: { alignItems: 'center', paddingVertical: 8 },
  deleteLinkText: { fontSize: 15, fontWeight: '600' },

  impressionCard: {
    borderRadius: 20,
    padding: 18,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  impressionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  impressionLabel: { fontSize: 17, fontWeight: '700' },
  impressionHint: { fontSize: 13, lineHeight: 18 },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 200,
  },
  saveBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  missingText: { fontSize: 16 },
  backLink: { fontSize: 15, fontWeight: '600' },

  // Modals
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 44,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  ratingSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  sheetTitle: { fontSize: 20, fontWeight: '800' },
  sheetBookName: { fontSize: 14, maxWidth: '85%', textAlign: 'center' },
  sheetMsg: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 4 },
  starsRow: { paddingVertical: 8 },
  ratingLabel: { fontSize: 15, fontWeight: '600', minHeight: 22 },
  sheetConfirmBtn: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  sheetConfirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  sheetCancelBtn: { paddingVertical: 10, paddingHorizontal: 24 },
  sheetCancelText: { fontSize: 15 },
});
