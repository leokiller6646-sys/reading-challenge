import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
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

import { BookSearch } from '../src/components/BookSearch';
import { DateRangePicker } from '../src/components/DateRangePicker';
import { StarRatingInput } from '../src/components/StarRating';
import { useApp } from '../src/context/AppContext';
import { useTabNav } from '../src/context/TabNavContext';
import type { BookStatus } from '../src/types';
import { isValidDateRange, todayDateOnlyString } from '../src/utils/date';

export default function BookFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { colors, getBook, addBook, updateBook, deleteBook } = useApp();
  const { goToLibrary } = useTabNav();
  const editingBook = params.id ? getBook(params.id) : undefined;
  const isEditing = Boolean(editingBook);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [status, setStatus] = useState<BookStatus>('reading');
  const [startedAt, setStartedAt] = useState(todayDateOnlyString());
  const [finishedAt, setFinishedAt] = useState(todayDateOnlyString());
  const [coverUrl, setCoverUrl] = useState<string | undefined>();
  const [coverId, setCoverId] = useState<number | undefined>();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);

  useEffect(() => {
    if (!editingBook) return;
    setTitle(editingBook.title);
    setAuthor(editingBook.author ?? '');
    setPublisher(editingBook.publisher ?? '');
    setStatus(editingBook.status);
    setStartedAt(editingBook.startedAt?.slice(0, 10) ?? todayDateOnlyString());
    setFinishedAt(editingBook.finishedAt?.slice(0, 10) ?? todayDateOnlyString());
    setCoverUrl(editingBook.coverUrl);
    setCoverId(editingBook.coverId);
    setRating(editingBook.rating ?? 0);
    setReview(editingBook.review ?? '');
  }, [editingBook]);

  const isFinishedEdit = isEditing && status === 'finished';

  const canSave =
    title.trim().length > 0 &&
    (isFinishedEdit ? isValidDateRange(startedAt, finishedAt) : /^\d{4}-\d{2}-\d{2}$/.test(startedAt));

  async function handleSave() {
    if (!canSave || submitting) return;
    setSubmitting(true);
    const nextStatus = isEditing ? status : 'reading';
    const payload = {
      title,
      author,
      publisher,
      status: nextStatus,
      startedAt,
      finishedAt: nextStatus === 'finished' ? finishedAt : undefined,
      coverUrl,
      coverId,
      rating: nextStatus === 'finished' && rating > 0 ? rating : undefined,
      review,
    };

    if (isEditing && editingBook) {
      await updateBook(editingBook.id, payload);
      router.back();
    } else {
      await addBook(payload);
      router.back();
      goToLibrary();
    }
    setSubmitting(false);
  }

  async function confirmDelete() {
    if (!editingBook) return;
    setDeleteVisible(false);
    await deleteBook(editingBook.id);
    router.back();
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* 헤더 */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} style={styles.headerBtn}>
            <Ionicons name="close" size={22} color={colors.textSecondary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {isEditing ? '책 수정' : '책 추가'}
          </Text>
          <Pressable
            onPress={handleSave}
            disabled={!canSave || submitting}
            style={[styles.saveBtn, { backgroundColor: canSave && !submitting ? colors.primary : colors.border }]}
          >
            <Text style={styles.saveBtnText}>
              {submitting ? '저장 중' : '저장'}
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* 상태 안내 배너 */}
          <View style={[styles.infoBanner, { backgroundColor: colors.primaryDeep }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
            <Text style={[styles.infoBannerText, { color: colors.primary }]}>
              {isEditing
                ? status === 'reading'
                  ? '완독 처리는 책 상세 화면에서 할 수 있어요.'
                  : `현재 상태: ${status === 'reading' ? '읽는 중' : '완독'}`
                : '새 책은 읽는 중으로 추가되어요.'}
            </Text>
          </View>

          {/* 책 검색 */}
          <SectionCard title="책 검색" colors={colors}>
            <BookSearch
              key={editingBook?.id ?? 'new'}
              title={title}
              author={author}
              publisher={publisher}
              coverUrl={coverUrl}
              coverId={coverId}
              onSelect={(result) => {
                setTitle(result.title);
                setAuthor(result.author ?? '');
                setPublisher(result.publisher ?? '');
                if (result.localCoverUri) {
                  setCoverUrl(result.localCoverUri);
                  setCoverId(undefined);
                } else if (result.coverUrl) {
                  setCoverUrl(result.coverUrl);
                  setCoverId(result.coverId);
                } else {
                  setCoverUrl(undefined);
                  setCoverId(undefined);
                }
              }}
              onClearSelection={() => {
                setCoverUrl(undefined);
                setCoverId(undefined);
              }}
            />
          </SectionCard>

          {/* 기본 정보 */}
          <SectionCard title="기본 정보" colors={colors}>
            <FieldInput
              label="제목 *"
              value={title}
              onChangeText={setTitle}
              placeholder="책 제목을 입력하세요"
              colors={colors}
            />
            <FieldInput
              label="저자"
              value={author}
              onChangeText={setAuthor}
              placeholder="저자 이름 (선택)"
              colors={colors}
            />
            <FieldInput
              label="출판사"
              value={publisher}
              onChangeText={setPublisher}
              placeholder="출판사 (선택)"
              colors={colors}
            />
          </SectionCard>

          {/* 독서 기간 */}
          <SectionCard title={isFinishedEdit ? '독서 기간' : '시작일'} colors={colors}>
            <DateRangePicker
              startedAt={startedAt}
              finishedAt={finishedAt}
              readingOnly={!isFinishedEdit}
              onChangeStartedAt={setStartedAt}
              onChangeFinishedAt={setFinishedAt}
            />
          </SectionCard>

          {/* 별점 (완독 수정 시) */}
          {isFinishedEdit ? (
            <SectionCard title="별점" colors={colors}>
              <StarRatingInput value={rating} onChange={setRating} />
            </SectionCard>
          ) : null}

          {/* 메모 */}
          <SectionCard title="메모" colors={colors}>
            <TextInput
              value={review}
              onChangeText={setReview}
              placeholder="간단한 메모를 남겨보세요"
              placeholderTextColor={colors.textSecondary}
              multiline
              style={[
                styles.textarea,
                { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
              ]}
            />
          </SectionCard>

          {/* 감상문 링크 */}
          {isEditing && editingBook?.status === 'finished' ? (
            <Pressable
              onPress={() => router.push({ pathname: '/book-detail', params: { id: editingBook.id } })}
              style={[styles.impressionLink, { backgroundColor: colors.primaryDeep }]}
            >
              <Ionicons name="book-outline" size={18} color={colors.primary} />
              <View style={styles.impressionLinkText}>
                <Text style={[styles.impressionTitle, { color: colors.primary }]}>독서 감상문</Text>
                <Text style={[styles.impressionDesc, { color: colors.primary, opacity: 0.7 }]}>
                  {editingBook.impression ? '작성된 감상문 보기 · 수정' : '긴 감상문을 쓰러 가기 →'}
                </Text>
              </View>
            </Pressable>
          ) : null}

          {/* 삭제 버튼 */}
          {isEditing ? (
            <Pressable
              onPress={() => setDeleteVisible(true)}
              style={styles.deleteBtn}
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={[styles.deleteBtnText, { color: colors.danger }]}>이 책 삭제하기</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 삭제 확인 모달 */}
      {deleteVisible ? (
        <View style={styles.overlay}>
          <Pressable style={styles.overlayBg} onPress={() => setDeleteVisible(false)} />
          <View style={[styles.deleteSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.deleteSheetTitle, { color: colors.text }]}>책을 삭제할까요?</Text>
            <Text style={[styles.deleteSheetMsg, { color: colors.textSecondary }]}>
              독서 기록이 모두 사라지고 복구할 수 없어요.
            </Text>
            <Pressable style={[styles.deleteConfirmBtn, { backgroundColor: colors.danger }]} onPress={confirmDelete}>
              <Text style={styles.deleteConfirmText}>삭제하기</Text>
            </Pressable>
            <Pressable style={styles.deleteCancelBtn} onPress={() => setDeleteVisible(false)}>
              <Text style={[styles.deleteCancelText, { color: colors.textSecondary }]}>취소</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function SectionCard({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useApp>['colors'];
}) {
  return (
    <View style={[sectionStyles.card, { backgroundColor: colors.card }]}>
      <Text style={[sectionStyles.title, { color: colors.textSecondary }]}>{title}</Text>
      {children}
    </View>
  );
}

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  colors: ReturnType<typeof useApp>['colors'];
}) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={[fieldStyles.label, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={[
          fieldStyles.input,
          { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
        ]}
      />
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  title: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
});

const fieldStyles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  saveBtn: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  content: { padding: 20, gap: 16, paddingBottom: 40 },

  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoBannerText: { flex: 1, fontSize: 13, fontWeight: '500', lineHeight: 18 },

  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
  },

  impressionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  impressionLinkText: { flex: 1, gap: 2 },
  impressionTitle: { fontSize: 15, fontWeight: '700' },
  impressionDesc: { fontSize: 13 },

  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  deleteBtnText: { fontSize: 15, fontWeight: '600' },

  // Delete confirm sheet
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 100 },
  overlayBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  deleteSheet: {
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
  },
  deleteSheetTitle: { fontSize: 20, fontWeight: '800' },
  deleteSheetMsg: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  deleteConfirmBtn: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  deleteConfirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  deleteCancelBtn: { paddingVertical: 10 },
  deleteCancelText: { fontSize: 15 },
});
