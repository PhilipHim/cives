import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguageCode, StoredAnalysis, UsageData } from '@/src/types';
import { FREE_ANALYSES_LIMIT, FREE_QUESTIONS_LIMIT } from '@/src/types';

export const STORAGE_KEYS = {
  language: 'acheron_language',
  onboarded: 'acheron_onboarded_v1',
  usage: 'acheron_usage',
  analyses: 'acheron_analyses_history',
  checkedActions: 'acheron_checked_actions',
  checkedDocuments: 'acheron_checked_documents',
  isPro: 'acheron_is_pro',
} as const;

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function getLanguage(): Promise<LanguageCode> {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.language);
  if (stored === 'de' || stored === 'en' || stored === 'tr' || stored === 'ar' || stored === 'ua') {
    return stored;
  }
  return 'de';
}

export async function setLanguage(lang: LanguageCode): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.language, lang);
}

export async function isOnboarded(): Promise<boolean> {
  const value = await AsyncStorage.getItem(STORAGE_KEYS.onboarded);
  return value === 'true';
}

export async function setOnboarded(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.onboarded, 'true');
}

export async function clearOnboarded(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.onboarded);
}

export async function getUsage(): Promise<UsageData> {
  const month = currentMonthKey();
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.usage);
  if (!raw) return { month, analyses: 0, questions: 0 };
  try {
    const parsed = JSON.parse(raw) as UsageData;
    if (parsed.month !== month) return { month, analyses: 0, questions: 0 };
    return parsed;
  } catch {
    return { month, analyses: 0, questions: 0 };
  }
}

export async function saveUsage(usage: UsageData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.usage, JSON.stringify(usage));
}

export async function incrementAnalyses(): Promise<UsageData> {
  const usage = await getUsage();
  const updated = { ...usage, analyses: usage.analyses + 1 };
  await saveUsage(updated);
  return updated;
}

export async function incrementQuestions(): Promise<UsageData> {
  const usage = await getUsage();
  const updated = { ...usage, questions: usage.questions + 1 };
  await saveUsage(updated);
  return updated;
}

export function canAnalyze(usage: UsageData): boolean {
  return usage.analyses < FREE_ANALYSES_LIMIT;
}

export function canAsk(usage: UsageData): boolean {
  return usage.questions < FREE_QUESTIONS_LIMIT;
}

export async function getAnalyses(): Promise<StoredAnalysis[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.analyses);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as StoredAnalysis[];
  } catch {
    return [];
  }
}

export async function saveAnalysis(analysis: StoredAnalysis): Promise<StoredAnalysis[]> {
  const existing = await getAnalyses();
  const updated = [analysis, ...existing.filter((a) => a.id !== analysis.id)].slice(0, 5);
  await AsyncStorage.setItem(STORAGE_KEYS.analyses, JSON.stringify(updated));
  return updated;
}

export async function getAnalysisById(id: string): Promise<StoredAnalysis | null> {
  const analyses = await getAnalyses();
  return analyses.find((a) => a.id === id) ?? null;
}

export async function getCheckedActions(analysisId: string): Promise<boolean[]> {
  const raw = await AsyncStorage.getItem(`${STORAGE_KEYS.checkedActions}:${analysisId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as boolean[];
  } catch {
    return [];
  }
}

export async function saveCheckedActions(analysisId: string, checked: boolean[]): Promise<void> {
  await AsyncStorage.setItem(`${STORAGE_KEYS.checkedActions}:${analysisId}`, JSON.stringify(checked));
}

export async function getCheckedDocuments(analysisId: string): Promise<boolean[]> {
  const raw = await AsyncStorage.getItem(`${STORAGE_KEYS.checkedDocuments}:${analysisId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as boolean[];
  } catch {
    return [];
  }
}

export async function saveCheckedDocuments(analysisId: string, checked: boolean[]): Promise<void> {
  await AsyncStorage.setItem(`${STORAGE_KEYS.checkedDocuments}:${analysisId}`, JSON.stringify(checked));
}

export async function isProUser(): Promise<boolean> {
  const value = await AsyncStorage.getItem(STORAGE_KEYS.isPro);
  return value === 'true';
}

export async function setProUser(value: boolean): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.isPro, value ? 'true' : 'false');
}
