'use client';

import { useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { I18nextProvider } from 'react-i18next';

import i18n, { STORAGE_KEY, isLocale, htmlLang } from '@/i18n';
import TanStackQueryProvider from '@/vendors/tanstack-query/provider';

export function Providers({ children }: { children: React.ReactNode }) {
  // Apply the persisted locale after mount (server + first client render use
  // the default 'zh' to keep hydration stable).
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (isLocale(stored) && stored !== i18n.language) {
      void i18n.changeLanguage(stored);
      document.documentElement.lang = htmlLang(stored);
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <I18nextProvider i18n={i18n}>
        <TanStackQueryProvider>{children}</TanStackQueryProvider>
      </I18nextProvider>
    </ThemeProvider>
  );
}
