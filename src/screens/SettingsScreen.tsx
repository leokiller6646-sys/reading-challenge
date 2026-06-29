import { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';

import { supportEmail } from '../config/appLinks';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import type { ThemePreference } from '../types';
import { getGoogleRedirectUriHints } from '../utils/googleAuth';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const THEME_OPTIONS: { label: string; value: ThemePreference; icon: IoniconName }[] = [
  { label: '시스템', value: 'system', icon: 'phone-portrait-outline' },
  { label: '라이트', value: 'light', icon: 'sunny-outline' },
  { label: '다크', value: 'dark', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const { colors, settings, updateSettings, resetLocalLibrary } = useApp();
  const { configured, user, signingIn, signInWithGoogle, signOut, deleteAccount } = useAuth();
  const [goalInput, setGoalInput] = useState(String(settings.yearGoal));
  const [copiedUri, setCopiedUri] = useState('');
  const [goalFocused, setGoalFocused] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setGoalInput(String(settings.yearGoal));
  }, [settings.yearGoal]);

  const redirectUriHints = getGoogleRedirectUriHints();

  async function copyUri(uri: string) {
    await Clipboard.setStringAsync(uri);
    setCopiedUri(uri);
    if (Platform.OS === 'android') ToastAndroid.show('복사됨', ToastAndroid.SHORT);
    setTimeout(() => setCopiedUri(''), 2000);
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
    } catch (error) {
      const message = error instanceof Error ? error.message : '구글 로그인에 실패했어요.';
      Alert.alert('로그인 실패', message);
    }
  }

  function handleDeleteAccount() {
    Alert.alert(
      '계정 및 데이터 삭제',
      '클라우드에 저장된 독서 기록과 계정이 삭제되고, 이 기기의 기록도 초기화돼요. 되돌릴 수 없어요.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            deleteAccount()
              .then(() => resetLocalLibrary())
              .then(() => Alert.alert('삭제 완료', '계정과 데이터가 삭제되었어요.'))
              .catch((error: unknown) => {
                const msg = error instanceof Error ? error.message : '계정 삭제에 실패했어요.';
                Alert.alert('삭제 실패', msg);
              });
          },
        },
      ],
    );
  }

  function handleSignOut() {
    Alert.alert('로그아웃', '로그아웃해도 이 기기의 기록은 남아 있어요.', [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: () => signOut().catch(() => undefined) },
    ]);
  }

  const initials = user?.displayName
    ? user.displayName.slice(0, 2).toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : '?';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.text }]}>설정</Text>

        {/* ── 계정 섹션 ── */}
        <SectionLabel label="계정" colors={colors} />
        <View style={[styles.listCard, { backgroundColor: colors.card }]}>
          {!configured ? (
            <View style={styles.listItem}>
              <View style={[styles.itemIcon, { backgroundColor: `${colors.textSecondary}15` }]}>
                <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
              </View>
              <View style={styles.itemBody}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>구글 로그인</Text>
                <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                  Firebase 설정 후 사용 가능해요
                </Text>
              </View>
            </View>
          ) : user ? (
            <>
              <View style={styles.profileItem}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    {user.displayName ?? '구글 계정'}
                  </Text>
                  <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                    {user.email ?? '이메일 없음'}
                  </Text>
                </View>
                <View style={[styles.syncBadge, { backgroundColor: `${colors.accent}18` }]}>
                  <Ionicons name="cloud-done-outline" size={14} color={colors.accent} />
                  <Text style={[styles.syncText, { color: colors.accent }]}>동기화 중</Text>
                </View>
              </View>
              <View style={[styles.hr, { backgroundColor: colors.border }]} />
              <Pressable style={styles.listItem} onPress={handleSignOut}>
                <View style={[styles.itemIcon, { backgroundColor: `${colors.textSecondary}15` }]}>
                  <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} />
                </View>
                <Text style={[styles.itemTitle, { color: colors.text }]}>로그아웃</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
              </Pressable>
              <View style={[styles.hr, { backgroundColor: colors.border }]} />
              <Pressable style={styles.listItem} onPress={handleDeleteAccount}>
                <View style={[styles.itemIcon, { backgroundColor: `${colors.danger}15` }]}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </View>
                <Text style={[styles.itemTitle, { color: colors.danger }]}>계정 및 데이터 삭제</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.danger} />
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.listItem}>
                <View style={[styles.itemIcon, { backgroundColor: `${colors.textSecondary}15` }]}>
                  <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
                </View>
                <View style={styles.itemBody}>
                  <Text style={[styles.itemTitle, { color: colors.text }]}>로그인 없이 사용 중</Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    이 기기에만 저장돼요
                  </Text>
                </View>
              </View>
              <View style={[styles.hr, { backgroundColor: colors.border }]} />
              <Pressable
                style={styles.listItem}
                onPress={handleGoogleSignIn}
                disabled={signingIn}
              >
                <View style={[styles.itemIcon, { backgroundColor: `${colors.primary}15` }]}>
                  <Ionicons name="logo-google" size={18} color={colors.primary} />
                </View>
                <View style={styles.itemBody}>
                  <Text style={[styles.itemTitle, { color: colors.primary }]}>
                    {signingIn ? '로그인 중...' : 'Google로 로그인'}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    기기를 바꿔도 기록이 유지돼요
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.primary} />
              </Pressable>

              {/* 리디렉션 URI 안내 */}
              {redirectUriHints.length > 0 && Platform.OS !== 'web' && (
                <>
                  <View style={[styles.hr, { backgroundColor: colors.border }]} />
                  <View style={[styles.redirectBlock, { backgroundColor: colors.separator }]}>
                    <Text style={[styles.redirectTitle, { color: colors.textSecondary }]}>
                      로그인 오류 시 — Google Cloud 리디렉션 URI 추가
                    </Text>
                    {redirectUriHints.map((uri) => (
                      <Pressable
                        key={uri}
                        onPress={() => copyUri(uri)}
                        style={[styles.uriRow, { borderColor: colors.border }]}
                      >
                        <Text style={[styles.mono, { color: colors.textSecondary, flex: 1 }]} numberOfLines={2}>
                          {uri}
                        </Text>
                        <Ionicons
                          name={copiedUri === uri ? 'checkmark-circle' : 'copy-outline'}
                          size={16}
                          color={copiedUri === uri ? colors.accent : colors.textSecondary}
                        />
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </>
          )}
        </View>

        {/* ── 독서 목표 ── */}
        <SectionLabel label="독서 목표" colors={colors} />
        <View style={[styles.listCard, { backgroundColor: colors.card }]}>
          <View style={styles.goalBlock}>
            <View style={styles.goalLabelRow}>
              <View style={[styles.itemIcon, { backgroundColor: `${colors.primary}15` }]}>
                <Ionicons name="trophy-outline" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {settings.year}년 목표 권수
              </Text>
            </View>
            <View style={styles.goalInputRow}>
              <TextInput
                value={goalInput}
                onChangeText={setGoalInput}
                onFocus={() => setGoalFocused(true)}
                onBlur={() => setGoalFocused(false)}
                keyboardType="number-pad"
                style={[
                  styles.goalInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: goalFocused ? colors.primary : colors.border,
                    color: colors.text,
                  },
                ]}
              />
              <Text style={[styles.goalUnit, { color: colors.textSecondary }]}>권</Text>
              <Pressable
                onPress={async () => {
                  const nextGoal = Number(goalInput);
                  if (nextGoal > 0 && nextGoal <= 365) {
                    await updateSettings({ yearGoal: Math.round(nextGoal) });
                  }
                }}
                style={[styles.goalSaveBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.goalSaveBtnText}>저장</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* ── 테마 ── */}
        <SectionLabel label="화면 테마" colors={colors} />
        <View style={[styles.listCard, { backgroundColor: colors.card }]}>
          <View style={styles.themeBlock}>
            {THEME_OPTIONS.map((opt, i) => {
              const active = settings.theme === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => updateSettings({ theme: opt.value })}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                    i === 0 && styles.themeBtnFirst,
                    i === THEME_OPTIONS.length - 1 && styles.themeBtnLast,
                  ]}
                >
                  <Ionicons name={opt.icon} size={15} color={active ? '#fff' : colors.textSecondary} />
                  <Text style={[styles.themeBtnText, { color: active ? '#fff' : colors.text }]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── 기타 ── */}
        <SectionLabel label="기타" colors={colors} />
        <View style={[styles.listCard, { backgroundColor: colors.card }]}>
          <Pressable style={styles.listItem} onPress={() => router.push('/privacy')}>
            <View style={[styles.itemIcon, { backgroundColor: `${colors.textSecondary}15` }]}>
              <Ionicons name="document-text-outline" size={18} color={colors.textSecondary} />
            </View>
            <Text style={[styles.itemTitle, { color: colors.text }]}>개인정보처리방침</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </Pressable>
          <View style={[styles.hr, { backgroundColor: colors.border }]} />
          <Pressable
            style={styles.listItem}
            onPress={() => Linking.openURL(`mailto:${supportEmail}`)}
          >
            <View style={[styles.itemIcon, { backgroundColor: `${colors.textSecondary}15` }]}>
              <Ionicons name="mail-outline" size={18} color={colors.textSecondary} />
            </View>
            <Text style={[styles.itemTitle, { color: colors.text }]}>문의 보내기</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>

        <Text style={[styles.version, { color: colors.textTertiary }]}>북로그 v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionLabel({
  label,
  colors,
}: {
  label: string;
  colors: ReturnType<typeof useApp>['colors'];
}) {
  return (
    <Text style={[sectionStyles.label, { color: colors.textSecondary }]}>{label}</Text>
  );
}
const sectionStyles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3, paddingHorizontal: 4 },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, gap: 8, paddingBottom: 48 },

  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
  },

  listCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 8,
  },
  hr: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },

  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: { flex: 1, gap: 2 },
  itemTitle: { flex: 1, fontSize: 15, fontWeight: '600' },
  itemSub: { fontSize: 12 },

  // Profile
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 15, fontWeight: '700' },
  profileEmail: { fontSize: 12, marginTop: 1 },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  syncText: { fontSize: 11, fontWeight: '700' },

  // Redirect block
  redirectBlock: {
    margin: 12,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  redirectTitle: { fontSize: 12, fontWeight: '600', lineHeight: 17 },
  uriRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  mono: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },

  // Goal
  goalBlock: {
    padding: 16,
    gap: 12,
  },
  goalLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalInput: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  goalUnit: { fontSize: 16, fontWeight: '600' },
  goalSaveBtn: {
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  goalSaveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // Theme
  themeBlock: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    paddingVertical: 10,
    borderRadius: 10,
  },
  themeBtnFirst: {},
  themeBtnLast: {},
  themeBtnText: { fontSize: 13, fontWeight: '600' },

  version: { fontSize: 12, textAlign: 'center', marginTop: 12 },
});
