'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import de from './locales/de.json';
import en from './locales/en.json';
import fr from './locales/fr.json';
import ja from './locales/ja.json';
import zh from './locales/zh.json';

export const LOCALES = ['zh', 'en', 'ja', 'fr', 'de'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'zh';
export const STORAGE_KEY = 'kiwi-lang';

/** BCP-47 tag for the <html lang> attribute. */
export const htmlLang = (locale: string): string => (locale.startsWith('zh') ? 'zh-Hant' : locale);

export const isLocale = (value: string | null | undefined): value is Locale =>
  !!value && (LOCALES as readonly string[]).includes(value);

// Initialize once. We deliberately force `lng: 'zh'` (no runtime language
// detection at init) so the server and the first client render agree — the
// stored locale is applied on mount in Providers to avoid a hydration mismatch.
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      zh: { translation: zh },
      en: { translation: en },
      ja: { translation: ja },
      fr: { translation: fr },
      de: { translation: de },
    },
    lng: DEFAULT_LOCALE,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: LOCALES as unknown as string[],
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export default i18n;
