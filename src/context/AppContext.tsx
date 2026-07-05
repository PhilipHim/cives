import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager } from 'react-native';
import type { LanguageCode, StoredAnalysis, UsageData } from '@/src/types';
import { FREE_ANALYSES_LIMIT, FREE_QUESTIONS_LIMIT } from '@/src/types';
import { translate, type TranslationKey } from '@/src/i18n';
import {
  canAnalyze,
  canAsk,
  getAnalyses,
  getLanguage,
  getUsage,
  isOnboarded,
  isProUser,
  setLanguage as persistLanguage,
  clearOnboarded,
  setOnboarded,
} from '@/src/services/storage';

interface AppContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  usage: UsageData;
  refreshUsage: () => Promise<void>;
  analyses: StoredAnalysis[];
  refreshAnalyses: () => Promise<void>;
  analysesRemaining: number;
  questionsRemaining: number;
  canScan: boolean;
  canQuestion: boolean;
  isPro: boolean;
  refreshPro: () => Promise<void>;
  onboarded: boolean | null;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  ready: boolean;
  isRtl: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('de');
  const [usage, setUsage] = useState<UsageData>({ month: '', analyses: 0, questions: 0 });
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [onboarded, setOnboardedState] = useState<boolean | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const [lang, usageData, history, onboardedFlag, proFlag] = await Promise.all([
      getLanguage(),
      getUsage(),
      getAnalyses(),
      isOnboarded(),
      isProUser(),
    ]);
    setLanguageState(lang);
    setUsage(usageData);
    setAnalyses(history);
    setOnboardedState(onboardedFlag);
    setIsPro(proFlag);
    const rtl = lang === 'ar';
    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setLanguage = useCallback(async (lang: LanguageCode) => {
    await persistLanguage(lang);
    setLanguageState(lang);
    const rtl = lang === 'ar';
    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => translate(language, key, params),
    [language],
  );

  const refreshUsage = useCallback(async () => {
    const usageData = await getUsage();
    setUsage(usageData);
  }, []);

  const refreshAnalyses = useCallback(async () => {
    const history = await getAnalyses();
    setAnalyses(history);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await setOnboarded();
    setOnboardedState(true);
  }, []);

  const resetOnboarding = useCallback(async () => {
    await clearOnboarded();
    setOnboardedState(false);
  }, []);

  const refreshPro = useCallback(async () => {
    setIsPro(await isProUser());
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      usage,
      refreshUsage,
      analyses,
      refreshAnalyses,
      analysesRemaining: Math.max(0, FREE_ANALYSES_LIMIT - usage.analyses),
      questionsRemaining: Math.max(0, FREE_QUESTIONS_LIMIT - usage.questions),
      canScan: canAnalyze(usage),
      canQuestion: canAsk(usage),
      isPro,
      refreshPro,
      onboarded,
      completeOnboarding,
      resetOnboarding,
      ready,
      isRtl: language === 'ar',
    }),
    [
      language,
      setLanguage,
      t,
      usage,
      refreshUsage,
      analyses,
      refreshAnalyses,
      onboarded,
      isPro,
      refreshPro,
      completeOnboarding,
      resetOnboarding,
      ready,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
