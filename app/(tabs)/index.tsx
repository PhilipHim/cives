import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, MessageCircle } from 'lucide-react-native';
import AnalysisHistoryCard from '@/src/components/AnalysisHistoryCard';
import UpgradeModal from '@/src/components/UpgradeModal';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { t, analyses, analysesRemaining, questionsRemaining } = useApp();
  const [upgradeVisible, setUpgradeVisible] = useState(false);

  const goScan = useCallback(() => {
    router.push('/(tabs)/scan');
  }, [router]);

  const goQuestions = useCallback(() => {
    router.push('/(tabs)/fragen');
  }, [router]);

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
  empty: {
    color: COLORS.mutedDark,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
});
