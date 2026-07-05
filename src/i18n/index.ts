import type { LanguageCode } from '@/src/types';
import de from './locales/de';
import en from './locales/en';
import tr from './locales/tr';
import ar from './locales/ar';
import ua from './locales/ua';
import type { TranslationKey, Translations } from './types';

const locales: Record<LanguageCode, Translations> = { de, en, tr, ar, ua };

export const GEMINI_LANGUAGE_NAMES: Record<LanguageCode, string> = {
  de: 'German',
  en: 'English',
  tr: 'Turkish',
  ar: 'Arabic',
  ua: 'Ukrainian',
};

export function translate(
  lang: LanguageCode,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  let text = locales[lang][key] ?? locales.en[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, String(v));
    });
  }
  return text;
}

export { locales };
export type { TranslationKey, Translations };
export { LANGUAGE_NAMES, LANGUAGE_LABELS } from './types';
