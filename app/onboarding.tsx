import { useState } from 'react';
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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../src/context/AppContext';

const GOAL_OPTIONS = [10, 20, 30, 52, 100];

const VALUE_PROPS = [
  { icon: '📖', text: '읽은 책을 간편하게 기록' },
  { icon: '📊', text: '월별 독서 통계로 한눈에 파악' },
  { icon: '🎯', text: '연간 목표를 설정하고 달성' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, completeOnboarding } = useApp();
  const [selectedGoal, setSelectedGoal] = useState(20);
  const [customGoal, setCustomGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolvedGoal = customGoal ? Number(customGoal) : selectedGoal;
  const isValidGoal = Number.isFinite(resolvedGoal) && resolvedGoal > 0 && resolvedGoal <= 365;

  async function handleStart() {
    if (!isValidGoal || submitting) return;
    setSubmitting(true);
    await completeOnboarding(Math.round(resolvedGoal));
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* 브랜드 헤더 */}
          <View style={styles.hero}>
            <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
              <Text style={styles.logoText}>북</Text>
            </View>
            <Text style={[styles.appName, { color: colors.primaryDark }]}>북로그</Text>
            <Text style={[styles.tagline, { color: colors.text }]}>
              올해, 몇 권 읽을 수 있을까요?
            </Text>
            <Text style={[styles.taglineSub, { color: colors.textSecondary }]}>
              독서 기록을 시작하고 목표를 함께 달성해 보세요.
            </Text>
          </View>

          {/* 가치 문구 */}
          <View style={[styles.valueCard, { backgroundColor: colors.card }]}>
            {VALUE_PROPS.map((item) => (
              <View key={item.text} style={styles.valueRow}>
                <View style={[styles.valueIcon, { backgroundColor: colors.primaryDeep }]}>
                  <Text style={styles.valueEmoji}>{item.icon}</Text>
                </View>
                <Text style={[styles.valueText, { color: colors.text }]}>{item.text}</Text>
              </View>
            ))}
          </View>

          {/* 목표 설정 */}
          <View style={[styles.goalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.goalCardTitle, { color: colors.text }]}>올해 목표 권수</Text>
            <Text style={[styles.goalCardSub, { color: colors.textSecondary }]}>
              나중에 설정에서 언제든지 바꿀 수 있어요.
            </Text>

            <View style={styles.goalOptions}>
              {GOAL_OPTIONS.map((goal) => {
                const active = !customGoal && selectedGoal === goal;
                return (
                  <Pressable
                    key={goal}
                    onPress={() => {
                      setCustomGoal('');
                      setSelectedGoal(goal);
                    }}
                    style={[
                      styles.goalChip,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.goalChipText, { color: active ? '#fff' : colors.text }]}>
                      {goal}권
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={customGoal}
              onChangeText={setCustomGoal}
              keyboardType="number-pad"
              placeholder="직접 입력 (예: 30)"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.customInput,
                {
                  backgroundColor: colors.background,
                  borderColor: customGoal ? colors.primary : colors.border,
                  color: colors.text,
                },
              ]}
            />

            {customGoal && !isValidGoal ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>
                1~365 사이의 숫자를 입력해 주세요.
              </Text>
            ) : null}
          </View>

          {/* 시작 버튼 */}
          <Pressable
            onPress={handleStart}
            disabled={!isValidGoal || submitting}
            style={[
              styles.startBtn,
              {
                backgroundColor: colors.primary,
                opacity: !isValidGoal || submitting ? 0.5 : 1,
              },
            ]}
          >
            <Text style={styles.startBtnText}>
              {submitting ? '시작 중...' : `${resolvedGoal}권 목표로 시작하기`}
            </Text>
          </Pressable>

          <Text style={[styles.footerNote, { color: colors.textSecondary }]}>
            목표는 설정에서 언제든 변경할 수 있어요
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 32,
    gap: 20,
    paddingBottom: 32,
  },

  hero: { alignItems: 'center', gap: 10, marginBottom: 4 },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  logoText: { fontSize: 36, fontWeight: '900', color: '#fff' },
  appName: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  tagline: { fontSize: 22, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5, lineHeight: 30 },
  taglineSub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },

  valueCard: {
    borderRadius: 20,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  valueIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueEmoji: { fontSize: 20 },
  valueText: { fontSize: 16, fontWeight: '600', flex: 1 },

  goalCard: {
    borderRadius: 20,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  goalCardTitle: { fontSize: 18, fontWeight: '800' },
  goalCardSub: { fontSize: 13, marginTop: -6 },
  goalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  goalChip: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  goalChipText: { fontSize: 15, fontWeight: '700' },
  customInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: { fontSize: 13, fontWeight: '500' },

  startBtn: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  startBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },

  footerNote: { textAlign: 'center', fontSize: 13 },
});
