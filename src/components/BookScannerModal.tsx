import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { palette } from '../theme/colors';
import type { BookSearchResult } from '../types/bookSearch';
import { searchBooks, searchBooksByIsbn } from '../utils/bookSearch';
import { consumeCoverScan, getCoverScanQuota } from '../utils/coverScanQuota';
import { extractSearchQueriesFromCover } from '../utils/coverOcr';
import { normalizeIsbn } from '../utils/isbn';

// ─── Types ───────────────────────────────────────────────────────────────────

type ScanMode = 'cover' | 'barcode';
type AppColors = (typeof palette)['light'];

/**
 * phase 상태머신
 * camera        → 카메라 뷰 (표지/바코드 모드 전환)
 * processing    → 로딩 스피너
 * textPick      → OCR 결과 목록, 사용자가 제목 후보 탭
 * noKey         → Google Vision API 키 미설정 안내
 * quotaExceeded → 오늘 스캔 한도 초과 → 프리미엄 유도
 * fallback      → 검색 실패 / 텍스트 없음 → 직접 입력
 */
type Phase =
  | { kind: 'camera'; mode: ScanMode }
  | { kind: 'processing'; message: string }
  | { kind: 'textPick'; lines: string[]; photoUri: string }
  | { kind: 'noKey'; photoUri: string }
  | { kind: 'quotaExceeded'; limit: number; isPremium: boolean }
  | { kind: 'fallback'; message: string; photoUri?: string };

interface BookScannerModalProps {
  visible: boolean;
  onClose: () => void;
  /** 검색 결과 + 로컬 표지 URI 전달 */
  onResults: (results: BookSearchResult[], localCoverUri?: string) => void;
  /** 프리미엄 업그레이드 화면으로 이동 (쿼터 초과 시 호출) */
  onUpgrade?: () => void;
  colors: AppColors;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function BookScannerModal({
  visible,
  onClose,
  onResults,
  onUpgrade,
  colors,
}: BookScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>({ kind: 'camera', mode: 'cover' });
  const [manualQuery, setManualQuery] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [quotaLabel, setQuotaLabel] = useState('');
  const cameraRef = useRef<CameraView>(null);
  const barcodeScannedRef = useRef(false);

  // 모달이 열릴 때마다 오늘 남은 표지 스캔 횟수를 불러와 표시
  const refreshQuota = useCallback(async () => {
    const q = await getCoverScanQuota();
    setQuotaLabel(`표지 스캔 오늘 ${q.remaining}/${q.limit}회 남음`);
  }, []);

  // visible 변경 시 쿼터 갱신
  const prevVisible = useRef(false);
  if (visible && !prevVisible.current) {
    prevVisible.current = true;
    void refreshQuota();
  } else if (!visible) {
    prevVisible.current = false;
  }

  const reset = useCallback(() => {
    setPhase({ kind: 'camera', mode: 'cover' });
    setManualQuery('');
    setCameraReady(false);
    barcodeScannedRef.current = false;
  }, []);

  function handleClose() {
    reset();
    onClose();
  }

  // ── 책 ISBN 조회 ────────────────────────────────────────────────────────────
  async function applyIsbn(raw: string) {
    const isbn = normalizeIsbn(raw);
    if (!isbn) {
      setPhase({ kind: 'fallback', message: 'ISBN을 인식하지 못했어요.\n직접 제목을 입력해 주세요.' });
      return;
    }
    setPhase({ kind: 'processing', message: 'ISBN으로 책 정보 조회 중...' });
    try {
      const results = await searchBooksByIsbn(isbn);
      if (results.length > 0) {
        onResults(results);
        handleClose();
      } else {
        setPhase({
          kind: 'fallback',
          message: 'ISBN으로 책을 찾지 못했어요.\n제목으로 검색해 보세요.',
        });
      }
    } catch {
      setPhase({ kind: 'fallback', message: '조회에 실패했어요. 다시 시도해 주세요.' });
    }
  }

  // ── 제목 후보로 검색 ─────────────────────────────────────────────────────────
  async function searchByQuery(query: string, photoUri?: string) {
    if (!query.trim()) return;
    setPhase({ kind: 'processing', message: `"${query}" 검색 중...` });
    try {
      const results = await searchBooks(query);
      if (results.length > 0) {
        // 표지 사진이 있고 API 커버가 없는 항목에 로컬 URI 연결
        const enriched = photoUri
          ? results.map((r) => (r.coverUrl ? r : { ...r, localCoverUri: photoUri }))
          : results;
        onResults(enriched, photoUri);
        handleClose();
      } else {
        setPhase({
          kind: 'fallback',
          message: `"${query}" 검색 결과가 없어요.\n다른 제목으로 검색해 보세요.`,
          photoUri,
        });
      }
    } catch {
      setPhase({ kind: 'fallback', message: '검색에 실패했어요. 다시 시도해 주세요.', photoUri });
    }
  }

  // ── 바코드 자동 인식 ─────────────────────────────────────────────────────────
  async function handleBarcodeScanned({ data }: { data: string }) {
    if (phase.kind !== 'camera' || barcodeScannedRef.current) return;
    barcodeScannedRef.current = true;
    await applyIsbn(data);
  }

  // ── 표지 촬영 ────────────────────────────────────────────────────────────────
  async function handleCapture() {
    if (phase.kind !== 'camera' || !cameraRef.current || !cameraReady) return;

    setPhase({ kind: 'processing', message: '표지 분석 중...' });
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });
      if (!photo?.uri) {
        setPhase({ kind: 'fallback', message: '사진 촬영에 실패했어요. 다시 시도해 주세요.' });
        return;
      }
      await analyzeCoverPhoto(photo.uri);
    } catch {
      setPhase({ kind: 'fallback', message: '촬영에 실패했어요. 다시 시도해 주세요.' });
    }
  }

  // ── 갤러리에서 표지 선택 (web 포함) ──────────────────────────────────────────
  async function handlePickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (result.canceled || !result.assets[0]?.uri) return;
    setPhase({ kind: 'processing', message: '표지 분석 중...' });
    await analyzeCoverPhoto(result.assets[0].uri);
  }

  // ── 공통 표지 분석 ───────────────────────────────────────────────────────────
  async function analyzeCoverPhoto(photoUri: string) {
    // TODO: 인앱 결제 연동 완료 후 쿼터 검사 재활성화
    // const quota = await getCoverScanQuota();
    // if (quota.remaining <= 0) {
    //   setPhase({ kind: 'quotaExceeded', limit: quota.limit, isPremium: quota.isPremium });
    //   return;
    // }

    // 1) API 키 확인
    const hasKey = Boolean(process.env.EXPO_PUBLIC_GOOGLE_CLOUD_VISION_API_KEY);
    if (!hasKey) {
      setPhase({ kind: 'noKey', photoUri });
      return;
    }

    // 쿼터 차감 (TODO: 인앱 결제 연동 후 활성화)
    // await consumeCoverScan();
    try {
      const lines = await extractSearchQueriesFromCover(photoUri);
      if (lines.length === 0) {
        setPhase({
          kind: 'fallback',
          message: '표지에서 텍스트를 찾지 못했어요.\n밝은 곳에서 표지 전체가 보이게 다시 찍거나\n제목을 직접 입력해 주세요.',
          photoUri,
        });
        return;
      }
      if (lines.length === 1) {
        await searchByQuery(lines[0], photoUri);
      } else {
        setPhase({ kind: 'textPick', lines, photoUri });
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? `인식 오류: ${err.message}`
          : '텍스트 인식에 실패했어요. 직접 제목을 입력해 주세요.';
      setPhase({ kind: 'fallback', message: msg, photoUri });
    }
  }

  // ─── Web fallback UI ─────────────────────────────────────────────────────────
  if (Platform.OS === 'web') {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
        <SafeAreaView style={[s.container, { backgroundColor: colors.background }]}>
          <ModalHeader title="책 스캔" onClose={handleClose} colors={colors} />
          <ScrollView contentContainerStyle={s.webBody}>
            <Text style={[s.webHint, { color: colors.textSecondary }]}>
              웹에서는 ISBN 번호를 직접 입력하거나 표지 사진을 선택해 검색할 수 있어요.
            </Text>
            <TextInput
              value={manualQuery}
              onChangeText={setManualQuery}
              placeholder="ISBN (978...) 또는 제목"
              placeholderTextColor={colors.textSecondary}
              style={[s.queryInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
              onSubmitEditing={() => searchByQuery(manualQuery)}
              returnKeyType="search"
            />
            <PrimaryButton
              label="검색"
              loading={phase.kind === 'processing'}
              onPress={() => searchByQuery(manualQuery)}
              color={colors.primary}
            />
            <SecondaryButton
              label="표지 사진 선택"
              onPress={handlePickImage}
              colors={colors}
            />
            {phase.kind === 'fallback' ? (
              <Text style={[s.errorText, { color: colors.danger }]}>{phase.message}</Text>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  }

  // ─── Permission gate ─────────────────────────────────────────────────────────
  if (!permission) return null;

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
        <SafeAreaView style={[s.permSafe, { backgroundColor: colors.background }]}>
          <Ionicons name="camera-outline" size={52} color={colors.primary} />
          <Text style={[s.permTitle, { color: colors.text }]}>카메라 권한이 필요해요</Text>
          <Text style={[s.permDesc, { color: colors.textSecondary }]}>
            책 표지와 바코드를 스캔해 책 정보를 자동으로 불러옵니다.
          </Text>
          <PrimaryButton label="권한 허용" onPress={requestPermission} color={colors.primary} />
          <Pressable onPress={handleClose}>
            <Text style={[s.cancelText, { color: colors.textSecondary }]}>취소</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    );
  }

  const currentMode = phase.kind === 'camera' ? phase.mode : 'cover';

  // ─── Camera UI ────────────────────────────────────────────────────────────────
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={s.cameraRoot}>
        {/* Live camera feed — always mounted to avoid restart flicker */}
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          onCameraReady={() => setCameraReady(true)}
          barcodeScannerSettings={
            phase.kind === 'camera' && phase.mode === 'barcode'
              ? { barcodeTypes: ['ean13', 'ean8', 'code128'] }
              : undefined
          }
          onBarcodeScanned={
            phase.kind === 'camera' && phase.mode === 'barcode'
              ? handleBarcodeScanned
              : undefined
          }
        />

        {/* ── textPick overlay ── */}
        {phase.kind === 'textPick' ? (
          <TextPickOverlay
            lines={phase.lines}
            photoUri={phase.photoUri}
            colors={colors}
            onPick={(line) => searchByQuery(line, phase.photoUri)}
            onManual={(q) => {
              setManualQuery(q);
              setPhase({ kind: 'fallback', message: '', photoUri: phase.photoUri });
            }}
            onRetake={() => {
              barcodeScannedRef.current = false;
              setPhase({ kind: 'camera', mode: 'cover' });
            }}
            onClose={handleClose}
          />
        ) : phase.kind === 'quotaExceeded' ? (
          /* ── quotaExceeded overlay ── */
          <SafeAreaView style={[s.overlayFull, s.darkBg]} edges={['top', 'bottom']}>
            <ModalHeader title="스캔 한도 초과" onClose={handleClose} colors={colors} textColor="#FFF" />
            <View style={s.noKeyBody}>
              <Text style={{ fontSize: 40 }}>📷</Text>
              <Text style={s.noKeyTitle}>
                오늘 표지 스캔 {phase.limit}회를 모두 사용했어요
              </Text>
              <Text style={s.noKeyDesc}>
                {phase.isPremium
                  ? '프리미엄 한도(하루 10회)를 모두 썼어요.\n내일 자정에 초기화돼요.'
                  : `무료 플랜은 하루 ${phase.limit}회까지만 사용할 수 있어요.\n월 ₩1,900 구독으로 하루 10회로 늘릴 수 있어요.`}
              </Text>
              {!phase.isPremium ? (
                <Pressable
                  style={s.noKeyButton}
                  onPress={() => { handleClose(); onUpgrade?.(); }}
                >
                  <Text style={s.noKeyButtonText}>월 ₩1,900 구독하기</Text>
                </Pressable>
              ) : null}
              <Pressable
                style={s.retakeBtn}
                onPress={() => { barcodeScannedRef.current = false; setPhase({ kind: 'camera', mode: 'barcode' }); }}
              >
                <Ionicons name="barcode-outline" size={18} color="rgba(255,255,255,0.8)" />
                <Text style={s.retakeBtnText}>ISBN 바코드로 검색하기</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        ) : phase.kind === 'noKey' ? (
          /* ── noKey overlay ── */
          <SafeAreaView style={[s.overlayFull, s.darkBg]} edges={['top', 'bottom']}>
            <ModalHeader title="API 키 필요" onClose={handleClose} colors={colors} textColor="#FFF" />
            <View style={s.noKeyBody}>
              <Ionicons name="key-outline" size={40} color="#FFE8A8" />
              <Text style={s.noKeyTitle}>Google Vision API 키가 없어요</Text>
              <Text style={s.noKeyDesc}>
                표지 텍스트 인식을 사용하려면{'\n'}
                EXPO_PUBLIC_GOOGLE_CLOUD_VISION_API_KEY{'\n'}환경 변수를 설정해 주세요.
              </Text>
              <Text style={s.noKeyDesc} selectable>
                지금은 ISBN 바코드 스캔이나{'\n'}제목 직접 입력으로 책을 추가할 수 있어요.
              </Text>
              <Pressable
                style={s.noKeyButton}
                onPress={() => setPhase({ kind: 'fallback', message: '', photoUri: phase.photoUri })}
              >
                <Text style={s.noKeyButtonText}>직접 입력하기</Text>
              </Pressable>
              <Pressable onPress={() => { barcodeScannedRef.current = false; setPhase({ kind: 'camera', mode: 'barcode' }); }}>
                <Text style={s.noKeyAlt}>바코드 스캔으로 이동 →</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        ) : phase.kind === 'fallback' ? (
          /* ── fallback overlay (수동 입력) ── */
          <SafeAreaView style={[s.overlayFull, s.darkBg]} edges={['top', 'bottom']}>
            <ModalHeader title="직접 검색" onClose={handleClose} colors={colors} textColor="#FFF" />
            {phase.photoUri ? (
              <Image source={{ uri: phase.photoUri }} style={s.thumbPreview} resizeMode="contain" />
            ) : null}
            <View style={s.fallbackBody}>
              {phase.message ? (
                <Text style={s.fallbackMessage}>{phase.message}</Text>
              ) : null}
              <TextInput
                value={manualQuery}
                onChangeText={setManualQuery}
                placeholder="책 제목 또는 저자 입력"
                placeholderTextColor="rgba(255,255,255,0.5)"
                style={s.fallbackInput}
                autoFocus
                onSubmitEditing={() => searchByQuery(manualQuery, phase.photoUri)}
                returnKeyType="search"
              />
              <Pressable
                style={s.fallbackSearchBtn}
                onPress={() => searchByQuery(manualQuery, phase.photoUri)}
              >
                <Text style={s.fallbackSearchBtnText}>검색하기</Text>
              </Pressable>
              <Pressable
                style={s.retakeBtn}
                onPress={() => {
                  barcodeScannedRef.current = false;
                  setPhase({ kind: 'camera', mode: 'cover' });
                }}
              >
                <Ionicons name="camera-outline" size={18} color="rgba(255,255,255,0.8)" />
                <Text style={s.retakeBtnText}>다시 촬영</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        ) : phase.kind === 'processing' ? (
          /* ── processing overlay ── */
          <View style={s.processingOverlay}>
            <ActivityIndicator color="#FFFFFF" size="large" />
            <Text style={s.processingText}>{phase.message}</Text>
          </View>
        ) : (
          /* ── normal camera overlay ── */
          <SafeAreaView style={s.overlayFull} edges={['top', 'bottom']}>
            {/* top bar */}
            <View style={s.topBar}>
              <Pressable onPress={handleClose} style={s.iconBtn}>
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </Pressable>
              <View style={s.modePill}>
                {(['cover', 'barcode'] as ScanMode[]).map((m) => (
                  <Pressable
                    key={m}
                    style={[s.modeChip, currentMode === m && s.modeChipActive]}
                    onPress={() => {
                      barcodeScannedRef.current = false;
                      setPhase({ kind: 'camera', mode: m });
                    }}
                  >
                    <Text style={[s.modeChipText, currentMode === m && s.modeChipTextActive]}>
                      {m === 'cover' ? '📷 표지' : '📦 바코드'}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={handlePickImage} style={s.iconBtn}>
                <Ionicons name="images-outline" size={26} color="#FFFFFF" />
              </Pressable>
            </View>

            {/* viewfinder */}
            <View style={s.viewfinderArea}>
              <View style={[s.frame, currentMode === 'barcode' ? s.barcodeFrame : s.coverFrame]}>
                <View style={[s.corner, s.corner_tl]} />
                <View style={[s.corner, s.corner_tr]} />
                <View style={[s.corner, s.corner_bl]} />
                <View style={[s.corner, s.corner_br]} />
              </View>
              <Text style={s.hintText}>
                {currentMode === 'cover'
                  ? '책 표지를 프레임 안에 맞추고 촬영하세요'
                  : '책 뒷면 ISBN 바코드를 프레임에 맞춰 주세요'}
              </Text>
            </View>

            {/* bottom controls */}
            <View style={s.bottomBar}>
              {currentMode === 'cover' ? (
                <>
                  <Pressable
                    onPress={handleCapture}
                    disabled={!cameraReady}
                    style={s.shutterOuter}
                  >
                    <View style={[s.shutterInner, !cameraReady && s.shutterDisabled]} />
                  </Pressable>
                  {quotaLabel ? (
                    <Text style={s.quotaLabel}>{quotaLabel}</Text>
                  ) : null}
                </>
              ) : (
                <Text style={s.autoScanText}>바코드를 자동으로 인식합니다</Text>
              )}
            </View>
          </SafeAreaView>
        )}
      </View>
    </Modal>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ModalHeader({
  title,
  onClose,
  colors,
  textColor,
}: {
  title: string;
  onClose: () => void;
  colors: AppColors;
  textColor?: string;
}) {
  const tc = textColor ?? colors.text;
  return (
    <View style={s.webHeader}>
      <Pressable onPress={onClose} style={s.iconBtn}>
        <Ionicons name="close" size={24} color={tc} />
      </Pressable>
      <Text style={[s.headerTitle, { color: tc }]}>{title}</Text>
      <View style={s.iconBtn} />
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  color,
  loading,
}: {
  label: string;
  onPress: () => void;
  color: string;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={[s.primaryBtn, { backgroundColor: color }]}
    >
      {loading ? (
        <ActivityIndicator color="#FFF" />
      ) : (
        <Text style={s.primaryBtnText}>{label}</Text>
      )}
    </Pressable>
  );
}

function SecondaryButton({
  label,
  onPress,
  colors,
}: {
  label: string;
  onPress: () => void;
  colors: AppColors;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.secondaryBtn, { borderColor: colors.border }]}
    >
      <Text style={[s.secondaryBtnText, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

/**
 * OCR로 인식된 텍스트 후보 목록을 보여주는 오버레이.
 * 사용자가 제목 후보를 탭하면 검색 시작.
 */
function TextPickOverlay({
  lines,
  photoUri,
  colors,
  onPick,
  onManual,
  onRetake,
  onClose,
}: {
  lines: string[];
  photoUri: string;
  colors: AppColors;
  onPick: (line: string) => void;
  onManual: (q: string) => void;
  onRetake: () => void;
  onClose: () => void;
}) {
  const [customQuery, setCustomQuery] = useState('');

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* blurred photo bg */}
      <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} blurRadius={8} resizeMode="cover" />
      <View style={s.textPickDim} />

      <SafeAreaView style={s.textPickSafe} edges={['top', 'bottom']}>
        <View style={s.topBar}>
          <Pressable onPress={onRetake} style={s.iconBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={s.textPickTitle}>인식된 텍스트</Text>
          <Pressable onPress={onClose} style={s.iconBtn}>
            <Ionicons name="close" size={24} color="#FFF" />
          </Pressable>
        </View>

        <Text style={s.textPickSubtitle}>검색할 제목을 탭하거나 직접 입력하세요</Text>

        {/* thumbnail */}
        <Image source={{ uri: photoUri }} style={s.textPickThumb} resizeMode="contain" />

        {/* candidate chips */}
        <ScrollView
          style={s.textPickScroll}
          contentContainerStyle={s.textPickChips}
          showsVerticalScrollIndicator={false}
        >
          {lines.map((line) => (
            <Pressable key={line} style={s.textChip} onPress={() => onPick(line)}>
              <Text style={s.textChipText} numberOfLines={2}>
                {line}
              </Text>
              <Ionicons name="search-outline" size={16} color="rgba(255,255,255,0.7)" />
            </Pressable>
          ))}
        </ScrollView>

        {/* manual input */}
        <View style={s.textPickFooter}>
          <TextInput
            value={customQuery}
            onChangeText={setCustomQuery}
            placeholder="직접 입력..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={s.textPickInput}
            onSubmitEditing={() => { if (customQuery.trim()) onPick(customQuery.trim()); }}
            returnKeyType="search"
          />
          <Pressable
            style={s.textPickSearchBtn}
            onPress={() => { if (customQuery.trim()) onPick(customQuery.trim()); }}
          >
            <Ionicons name="search" size={20} color="#FFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CORNER_SIZE = 20;
const CORNER_THICKNESS = 3;

const s = StyleSheet.create({
  // root
  container: { flex: 1 },
  cameraRoot: { flex: 1, backgroundColor: '#000' },

  // overlays
  overlayFull: { flex: 1, justifyContent: 'space-between' },
  darkBg: { backgroundColor: 'rgba(10,20,16,0.95)' },

  // top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },

  // mode pill
  modePill: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  modeChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999 },
  modeChipActive: { backgroundColor: '#FFFFFF' },
  modeChipText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  modeChipTextActive: { color: '#1A1A1A' },

  // viewfinder
  viewfinderArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  frame: { position: 'relative' },
  coverFrame: { width: 240, height: 320 },
  barcodeFrame: { width: 300, height: 120 },

  // corner decorations
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: '#FFFFFF',
  },
  corner_tl: { top: 0, left: 0, borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  corner_tr: { top: 0, right: 0, borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  corner_bl: { bottom: 0, left: 0, borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  corner_br: { bottom: 0, right: 0, borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },

  hintText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowRadius: 8,
    paddingHorizontal: 24,
  },

  // bottom bar
  bottomBar: {
    alignItems: 'center',
    paddingBottom: 32,
    minHeight: 110,
    justifyContent: 'center',
  },
  shutterOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF' },
  shutterDisabled: { backgroundColor: 'rgba(255,255,255,0.4)' },
  autoScanText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 6,
  },
  quotaLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },

  // processing overlay
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  processingText: { color: '#FFF', fontSize: 16, fontWeight: '600' },

  // textPick overlay
  textPickDim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  textPickSafe: { flex: 1 },
  textPickTitle: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  textPickSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  textPickThumb: {
    width: '60%',
    height: 160,
    alignSelf: 'center',
    borderRadius: 8,
    marginVertical: 8,
  },
  textPickScroll: { flex: 1, paddingHorizontal: 20 },
  textPickChips: { gap: 10, paddingVertical: 8 },
  textChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 8,
  },
  textChipText: {
    flex: 1,
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  textPickFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  textPickInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 15,
  },
  textPickSearchBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // noKey overlay
  noKeyBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  noKeyTitle: { color: '#FFE8A8', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  noKeyDesc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  noKeyButton: {
    backgroundColor: '#00754A',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 36,
    marginTop: 8,
  },
  noKeyButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  noKeyAlt: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 4,
  },

  // fallback overlay
  thumbPreview: {
    width: '55%',
    height: 140,
    alignSelf: 'center',
    borderRadius: 8,
    marginVertical: 8,
  },
  fallbackBody: { flex: 1, padding: 24, gap: 14, justifyContent: 'center' },
  fallbackMessage: {
    color: '#FFE8A8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  fallbackInput: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFF',
    fontSize: 16,
  },
  fallbackSearchBtn: {
    backgroundColor: '#00754A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  fallbackSearchBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  retakeBtnText: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },

  // permission
  permSafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  permTitle: { fontSize: 20, fontWeight: '800', marginTop: 8 },
  permDesc: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 8 },
  cancelText: { fontSize: 16, marginTop: 12 },

  // web
  webHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  webBody: { padding: 20, gap: 14 },
  webHint: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  queryInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
  },
  primaryBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  secondaryBtnText: { fontSize: 16, fontWeight: '700' },
  errorText: { fontSize: 14, textAlign: 'center' },
});

// ─── hook passthrough for useState in sub-component ──────────────────────────
// TextPickOverlay uses useState internally, it's declared above as a function component.
// No additional wiring needed.
