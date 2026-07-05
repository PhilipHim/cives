import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileText, Camera, Languages } from 'lucide-react-native';
import { useApp } from '@/src/context/AppContext';
import { LANGUAGE_LABELS } from '@/src/i18n';
import type { LanguageCode } from '@/src/types';
import { ACCENT, COLORS, MIN_TOUCH } from '@/src/themes/rn-tokens';

const { width } = Dimensions.get('window');
const LANGUAGES: LanguageCode[] = ['de', 'en', 'tr', 'ar', 'ua'];

const SLIDES = [
  { icon: FileText, titleKey: 'onboarding1Title' as const, bodyKey: 'onboarding1Body' as const },
  { icon: Camera, titleKey: 'onboarding2Title' as const, bodyKey: 'onboarding2Body' as const },
  { icon: Languages, titleKey: 'onboarding3Title' as const, bodyKey: 'onboarding3Body' as const },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { t, setLanguage, completeOnboarding } = useApp();
  const [index, setIndex] = useState(0);
  const [selectedLang, setSelectedLang] = useState<LanguageCode>('de');
  const listRef = useRef<FlatList>(null);

  const finish = async () => {
    await setLanguage(selectedLang);
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const goNext = () => {
    if (index < SLIDES.length - 1) {
      const next = index + 1;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    } else {
      void finish();
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const isLast = index === SLIDES.length - 1;

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <View style={s.skipRow}>
        <TouchableOpacity onPress={finish} style={s.skipBtn} hitSlop={12}>
          <Text style={s.skipText}>{t('onboardingSkip')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.titleKey}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item, index: slideIndex }) => {
          const Icon = item.icon;
          return (
            <View style={[s.slide, { width }]}>
              <View style={s.iconBox}>
                <Icon size={48} color={ACCENT.primary} strokeWidth={1.5} />
              </View>
              <Text style={s.title}>{t(item.titleKey)}</Text>
              <Text style={s.body}>{t(item.bodyKey)}</Text>

              {slideIndex === 0 && (
                <View style={s.langSection}>
                  <Text style={s.langLabel}>{t('selectLanguage')}</Text>
                  {LANGUAGES.map((lang) => {
                    const active = selectedLang === lang;
                    return (
                      <TouchableOpacity
                        key={lang}
                        style={[s.langBtn, active && s.langBtnActive]}
                        onPress={() => setSelectedLang(lang)}
                      >
                        <Text style={[s.langBtnText, active && s.langBtnTextActive]}>
                          {LANGUAGE_LABELS[lang]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          );
        }}
      />

      <View style={s.footer}>
        <View style={s.dots}>
          {SLIDES.map((slide, i) => (
            <View key={slide.titleKey} style={[s.dot, i === index && s.dotActive]} />
          ))}
        </View>
        <TouchableOpacity style={s.nextBtn} onPress={goNext} activeOpacity={0.85}>
          <Text style={s.nextText}>{isLast ? t('onboardingStart') : t('onboardingNext')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skipBtn: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
  },
  skipText: {
    color: COLORS.mutedDark,
    fontSize: 15,
    fontWeight: '600',
  },
  slide: {
    paddingHorizontal: 28,
    paddingTop: 24,
    alignItems: 'center',
  },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: ACCENT.soft,
    borderWidth: 1,
    borderColor: ACCENT.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 30,
  },
  body: {
    fontSize: 15,
    color: COLORS.mutedDark,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  langSection: {
    marginTop: 24,
    alignSelf: 'stretch',
    gap: 6,
  },
  langLabel: {
    color: ACCENT.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  langBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langBtnActive: {
    borderColor: ACCENT.border,
    backgroundColor: ACCENT.soft,
  },
  langBtnText: {
    color: COLORS.textDark,
    fontSize: 14,
    textAlign: 'center',
  },
  langBtnTextActive: {
    color: ACCENT.primary,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 28,
    paddingBottom: 16,
    gap: 16,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    backgroundColor: ACCENT.primary,
    width: 24,
  },
  nextBtn: {
    backgroundColor: ACCENT.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
