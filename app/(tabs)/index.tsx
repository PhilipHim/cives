import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, MessageCircle } from 'lucide-react-native';
import AnalysisHistoryCard from '@/src/components/AnalysisHistoryCard';
import ChatResponseCard from '@/src/components/ChatResponseCard';
import DeadlineCard from '@/src/components/DeadlineCard';
import UpgradeModal from '@/src/components/UpgradeModal';
import { useToast } from '@/src/components/Toast';
import { COMMON_SITUATIONS } from '@/src/constants/situations';
import { useApp } from '@/src/context/AppContext';
import type { TranslationKey } from '@/src/i18n';
import { askBureaucracyQuestion } from '@/src/services/geminiService';
import { incrementQuestions } from '@/src/services/storage';
import type { ChatResponse } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { t, analyses, analysesRemaining, questionsRemaining, language, canQuestion, refreshUsage } =
    useApp();
  const [upgradeVisible, setUpgradeVisible] = useState(false);
  const [situationLoading, setSituationLoading] = useState(false);
  const [situationResponse, setSituationResponse] = useState<ChatResponse | null>(null);
  const [activeSituation, setActiveSituation] = useState<string | null>(null);

  const deadlineAnalyses = useMemo(
    () =>
      analyses
        .filter((a) => a.result.deadline)
        .sort((a, b) => {
          const da = new Date(a.result.deadline!).getTime();
          const db = new Date(b.result.deadline!).getTime();
          return da - db;
        }),
    [analyses],
  );

  const goScan = useCallback(() => {
    router.push('/(tabs)/scan');
  }, [router]);

  const goQuestions = useCallback(() => {
    router.push('/(tabs)/fragen');
  }, [router]);

  const handleSituation = useCallback(
    async (situationId: string, questionKey: TranslationKey) => {
      if (!canQuestion) {
        setUpgradeVisible(true);
        return;
      }

      setActiveSituation(situationId);
      setSituationResponse(null);
      setSituationLoading(true);

      try {
        const question = t(questionKey);
        const response = await askBureaucracyQuestion(question, language);
        await incrementQuestions();
        await refreshUsage();
        setSituationResponse(response);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'network_error';
        if (code === 'api_key_missing') {
          showToast(t('apiKeyMissing'), 'error');
        } else {
          showToast(t('networkError'), 'error');
        }
        setActiveSituation(null);
      } finally {
        setSituationLoading(false);
      }
    },
    [canQuestion, language, refreshUsage, showToast, t],
  );

  const handleUpgrade = () => {
    setUpgradeVisible(false);
    showToast(t('comingSoon'));
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={s.greeting}>{t('appName')}</Text>
        <Text style={s.subtitle}>{t('recentAnalyses')}</Text>

        <View style={s.ctaRow}>
          <TouchableOpacity style={s.ctaPrimary} onPress={goScan} activeOpacity={0.85}>
            <Camera size={22} color={COLORS.white} />
            <Text style={s.ctaPrimaryText}>{t('scanLetter')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.ctaSecondary} onPress={goQuestions} activeOpacity={0.85}>
            <MessageCircle size={22} color={ACCENT.primary} />
            <Text style={s.ctaSecondaryText}>{t('askQuestion')}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.usageCard}>
          <Text style={s.usageTitle}>{t('usageRemaining')}</Text>
          <View style={s.usageRow}>
            <View style={s.usageItem}>
              <Text style={s.usageCount}>{analysesRemaining}</Text>
              <Text style={s.usageLabel}>{t('analysesLeft')}</Text>
            </View>
            <View style={s.usageDivider} />
            <View style={s.usageItem}>
              <Text style={s.usageCount}>{questionsRemaining}</Text>
              <Text style={s.usageLabel}>{t('questionsLeft')}</Text>
            </View>
          </View>
        </View>

        <Text style={s.sectionTitle}>{t('commonSituations')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipsRow}
        >
          {COMMON_SITUATIONS.map((situation) => {
            const active = activeSituation === situation.id;
            return (
              <TouchableOpacity
                key={situation.id}
                style={[s.chip, active && s.chipActive]}
                onPress={() => handleSituation(situation.id, situation.questionKey)}
                activeOpacity={0.85}
                disabled={situationLoading}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>
                  {t(situation.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {situationLoading && (
          <View style={s.situationLoading}>
            <ActivityIndicator color={ACCENT.primary} />
          </View>
        )}
        {situationResponse && <ChatResponseCard response={situationResponse} />}

        {analyses.length === 0 ? (
          <Text style={s.empty}>{t('noAnalysesYet')}</Text>
        ) : (
          analyses.map((item) => (
            <AnalysisHistoryCard
              key={item.id}
              analysis={item}
              onPress={() => router.push(`/analysis/${item.id}`)}
            />
          ))
        )}

        <Text style={s.sectionTitle}>{t('deadlines')}</Text>
        {deadlineAnalyses.length === 0 ? (
          <Text style={s.emptyDeadlines}>{t('noDeadlines')}</Text>
        ) : (
          deadlineAnalyses.map((item) => (
            <DeadlineCard
              key={item.id}
              analysis={item}
              onPress={() => router.push(`/analysis/${item.id}`)}
            />
          ))
        )}
      </ScrollView>

      <UpgradeModal
        visible={upgradeVisible}
        onClose={() => setUpgradeVisible(false)}
        onUpgrade={handleUpgrade}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.mutedDark,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.mutedDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 8,
  },
  ctaRow: {
    gap: 12,
    marginBottom: 20,
  },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: ACCENT.primary,
    borderRadius: 16,
    paddingVertical: 18,
  },
  ctaPrimaryText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  ctaSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: ACCENT.soft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ACCENT.border,
    paddingVertical: 18,
  },
  ctaSecondaryText: {
    color: ACCENT.primary,
    fontSize: 17,
    fontWeight: '700',
  },
  usageCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 20,
  },
  usageTitle: {
    color: COLORS.mutedDark,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  usageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usageItem: {
    flex: 1,
    alignItems: 'center',
  },
  usageCount: {
    color: ACCENT.primary,
    fontSize: 28,
    fontWeight: '700',
  },
  usageLabel: {
    color: COLORS.mutedDark,
    fontSize: 13,
    marginTop: 2,
  },
  usageDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  chipsRow: {
    gap: 10,
    paddingBottom: 16,
  },
  chip: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipActive: {
    backgroundColor: ACCENT.soft,
    borderColor: ACCENT.border,
  },
  chipText: {
    color: COLORS.textDark,
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextActive: {
    color: ACCENT.primary,
  },
  situationLoading: {
    paddingVertical: 16,
    alignItems: 'flex-start',
  },
  empty: {
    color: COLORS.mutedDark,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  emptyDeadlines: {
    color: COLORS.mutedDark,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
});
