import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../src/context/AppContext';
import { supportEmail } from '../src/config/appLinks';

const SECTIONS = [
  {
    title: '1. 수집하는 개인정보 항목',
    body: `북로그는 아래의 개인정보를 수집합니다.\n\n• Google 로그인 시: 이름, 이메일 주소, 프로필 사진\n• 독서 기록: 등록한 책 제목·저자·출판사·독서 상태·메모 등 (직접 입력)\n• 앱 이용 정보: Google AdMob을 통한 광고 식별자(GAID/IDFA) - 광고 제거 구독 시 수집 안 함`,
  },
  {
    title: '2. 개인정보 수집 및 이용 목적',
    body: `• 기기 간 독서 기록 동기화 (Google 로그인 시)\n• 맞춤형 광고 제공 (무료 플랜)\n• 인앱 구독 관리 (RevenueCat)`,
  },
  {
    title: '3. 개인정보 보유 및 이용 기간',
    body: `• Google 계정 연동 데이터: 앱 내 '계정 및 데이터 삭제'를 통해 언제든지 즉시 삭제 가능\n• 로그인하지 않은 경우: 기기 내 로컬 저장소에만 보관되며 앱 삭제 시 제거됨\n• 법령에 의한 보존이 필요한 경우 해당 기간까지 보관 후 파기`,
  },
  {
    title: '4. 개인정보 제3자 제공',
    body: `북로그는 원칙적으로 이용자의 개인정보를 외부에 제공하지 않습니다.\n단, 아래의 서비스에 처리를 위탁합니다.\n\n• Google Firebase (Firestore, Authentication) — 데이터 저장·인증\n• Google AdMob — 광고 제공 (무료 플랜)\n• RevenueCat — 구독 결제 관리`,
  },
  {
    title: '5. 이용자의 권리',
    body: `이용자는 언제든지 아래의 권리를 행사할 수 있습니다.\n\n• 개인정보 열람·수정: 앱 내 설정 > 계정\n• 개인정보 삭제: 앱 내 설정 > 계정 > '계정 및 데이터 삭제'\n• 구독 해지: 기기의 구독 관리 페이지 (Google Play / App Store)`,
  },
  {
    title: '6. 쿠키 및 추적 기술',
    body: `북로그는 웹 쿠키를 사용하지 않습니다. Google AdMob은 광고 목적으로 기기 식별자를 사용할 수 있습니다. 기기 설정에서 광고 추적을 제한할 수 있습니다.`,
  },
  {
    title: '7. 개인정보 보호 책임자',
    body: `개인정보 처리에 관한 문의사항은 아래로 연락해 주세요.\n\n이메일: ${supportEmail}`,
  },
  {
    title: '8. 개인정보처리방침 변경',
    body: `본 방침은 관련 법률 및 서비스 변경에 따라 업데이트될 수 있습니다. 변경 시 앱 내 공지를 통해 안내합니다.\n\n시행일: 2025년 1월 1일`,
  },
];

export default function PrivacyPolicyScreen() {
  const { colors } = useApp();
  const router = useRouter();

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[s.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.text }]}>개인정보처리방침</Text>
        <View style={s.backBtn} />
      </View>

      <ScrollView contentContainerStyle={s.content}>
        <Text style={[s.intro, { color: colors.textSecondary }]}>
          북로그(이하 "앱")는 이용자의 개인정보를 소중히 여기며, 『개인정보 보호법』을 준수합니다.
        </Text>

        {SECTIONS.map((sec) => (
          <View key={sec.title} style={s.section}>
            <Text style={[s.sectionTitle, { color: colors.text }]}>{sec.title}</Text>
            <Text style={[s.sectionBody, { color: colors.textSecondary }]}>{sec.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 20, gap: 20, paddingBottom: 48 },
  intro: { fontSize: 14, lineHeight: 22 },
  section: { gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  sectionBody: { fontSize: 14, lineHeight: 22 },
});
