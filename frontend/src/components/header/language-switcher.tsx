'use client';

import { Check, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { LOCALES, STORAGE_KEY, htmlLang, type Locale } from '@/i18n';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = i18n.resolvedLanguage ?? i18n.language ?? 'zh';

  const change = (locale: Locale) => {
    void i18n.changeLanguage(locale);
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* ignore storage failures (private mode, etc.) */
    }
    document.documentElement.lang = htmlLang(locale);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('header.language')}
          className="text-muted-foreground hover:text-foreground"
        >
          <Globe className="size-[1.15rem]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {LOCALES.map((locale) => {
          const active = current.startsWith(locale);
          return (
            <DropdownMenuItem
              key={locale}
              onClick={() => change(locale)}
              className={cn('justify-between gap-6', active && 'text-primary')}
            >
              <span>{t(`languages.${locale}`)}</span>
              {active && <Check className="size-4" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
