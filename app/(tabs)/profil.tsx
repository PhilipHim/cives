import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Crown } from 'lucide-react-native';
import UpgradeModal from '@/src/components/UpgradeModal';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { LANGUAGE_LABELS } from '@/src/i18n';
import { setProUser } from '@/src/services/storage';
import type { LanguageCode } from '@/src/types';
import { FREE_ANALYSES_LIMIT, FREE_QUESTIONS_LIMIT } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

const LANGUAGES: LanguageCode[] = ['de', 'en', 'tr', 'ar', 'ua'];

export default function ProfilScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { t, language, setLanguage, usage, resetOnboarding, isPro, refreshPro } = useApp();
  const [upgradeVisible, setUpgradeVisible] = useState(false);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const handleUpgrade = () => {
    setUpgradeVisible(false);
    showToast(t('comingSoon'));
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>{t('profileTitle')}</Text>

        <View style={s.card}>
          <Text style={s.cardLabel}>{t('language')}</Text>
          {LANGUAGES.map((lang) => {
            const active = language === lang;
            return (
              <TouchableOpacity
                key={lang}
                style={[s.langRow, active && s.langRowActive]}
                onPress={() => setLanguage(lang)}
                activeOpacity={0.85}
              >
                <Text style={[s.langText, active && s.langTextActive]}>
                  {LANGUAGE_LABELS[lang]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={s.card}>
          <Text style={s.cardLabel}>{t('usageStats')}</Text>
          <View style={s.statRow}>
            <Text style={s.statLabel}>{t('analysesUsed')}</Text>
            <Text style={s.statValue}>
              {usage.analyses}/{FREE_ANALYSES_LIMIT}
            </Text>
          </View>
          <View style={s.statRow}>
            <Text style={s.statLabel}>{t('questionsUsed')}</Text>
            <Text style={s.statValue}>
              {usage.questions}/{FREE_QUESTIONS_LIMIT}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={s.upgradeBtn}
          onPress={() => setUpgradeVisible(true)}
          activeOpacity={0.85}
        >
          <Crown size={20} color={COLORS.white} />
          <View style={s.upgradeTextWrap}>
            <Text style={s.upgradeTitle}>{t('upgradePro')}</Text>
            <Text style={s.upgradePrice}>{t('proPrice')}</Text>
          </View>
        </TouchableOpacity>

        <Text style={s.version}>
          {t('version')} {version}
        </Text>

        {__DEV__ && (
          <>
            <TouchableOpacity
              style={s.devReset}
              onPress={async () => {
                await setProUser(!isPro);
                await refreshPro();
                showToast(isPro ? 'Pro deaktiviert' : 'Pro aktiviert (Dev)');
              }}
              activeOpacity={0.85}
            >
              <Text style={s.devResetText}>
                {isPro ? 'Pro deaktivieren (Dev)' : 'Pro aktivieren (Dev)'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.devReset}
              onPress={async () => {
                await resetOnboarding();
                showToast('Onboarding zurückgesetzt');
                router.replace('/onboarding');
              }}
              activeOpacity={0.85}
            >
              <Text style={s.devResetText}>Onboarding zurücksetzen (Dev)</Text>
            </TouchableOpacity>
          </>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 20,
  },
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  cardLabel: {
    color: ACCENT.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  langRow: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  langRowActive: {
    backgroundColor: ACCENT.soft,
    borderWidth: 1,
    borderColor: ACCENT.border,
  },
  langText: {
    color: COLORS.textDark,
    fontSize: 15,
  },
  langTextActive: {
    color: ACCENT.primary,
    fontWeight: '700',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statLabel: {
    color: COLORS.mutedDark,
    fontSize: 15,
  },
  statValue: {
    color: COLORS.textDark,
    fontSize: 15,
    fontWeight: '700',
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: ACCENT.primary,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
  },
  upgradeTextWrap: {
    flex: 1,
  },
  upgradeTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  upgradePrice: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
  },
  version: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  devReset: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  devResetText: {
    color: COLORS.muted,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
});
