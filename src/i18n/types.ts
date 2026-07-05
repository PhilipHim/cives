export type TranslationKey =
  | 'appName'
  | 'appTagline'
  | 'tabHome'
  | 'tabScan'
  | 'tabQuestions'
  | 'tabProfile'
  | 'scanLetter'
  | 'askQuestion'
  | 'recentAnalyses'
  | 'noAnalysesYet'
  | 'usageRemaining'
  | 'analysesLeft'
  | 'questionsLeft'
  | 'scanTitle'
  | 'scanSubtitle'
  | 'takePhoto'
  | 'uploadPhoto'
  | 'analyzing'
  | 'analysisFailed'
  | 'analysisFailedHint'
  | 'questionsTitle'
  | 'questionsSubtitle'
  | 'questionPlaceholder'
  | 'send'
  | 'summary'
  | 'deadline'
  | 'noDeadline'
  | 'daysLeft'
  | 'daysOverdue'
  | 'today'
  | 'requiredActions'
  | 'requiredDocuments'
  | 'consequences'
  | 'bureaucraticTerms'
  | 'answer'
  | 'steps'
  | 'documents'
  | 'tip'
  | 'profileTitle'
  | 'language'
  | 'usageStats'
  | 'analysesUsed'
  | 'questionsUsed'
  | 'upgradePro'
  | 'proPrice'
  | 'comingSoon'
  | 'version'
  | 'upgradeTitle'
  | 'upgradeSubtitle'
  | 'proBenefit1'
  | 'proBenefit2'
  | 'proBenefit3'
  | 'proBenefit4'
  | 'maybeLater'
  | 'limitReached'
  | 'onboardingSkip'
  | 'onboardingNext'
  | 'onboardingStart'
  | 'onboarding1Title'
  | 'onboarding1Body'
  | 'onboarding2Title'
  | 'onboarding2Body'
  | 'onboarding3Title'
  | 'onboarding3Body'
  | 'selectLanguage'
  | 'feedbackTitle'
  | 'feedbackPlaceholder'
  | 'feedbackSend'
  | 'feedbackThanks'
  | 'feedbackError'
  | 'feedbackMinChars'
  | 'urgencyHigh'
  | 'urgencyMedium'
  | 'urgencyLow'
  | 'cameraPermission'
  | 'galleryPermission'
  | 'apiKeyMissing'
  | 'networkError'
  | 'retry';

export type Translations = Record<TranslationKey, string>;

import type { LanguageCode } from '@/src/types';

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  de: 'Deutsch',
  en: 'English',
  tr: 'Turkce',
  ar: 'Arabic',
  ua: 'Ukrainian',
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  de: 'Deutsch (DE)',
  en: 'English (EN)',
  tr: 'Turkce (TR)',
  ar: 'العربية (AR)',
  ua: 'Українська (UA)',
};
