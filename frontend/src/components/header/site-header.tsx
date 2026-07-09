'use client';

import { motion } from 'framer-motion';
import { CalendarDays, Compass, LogIn, Mail, MapPin, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { TAB_ORDER, useSite, type TabKey } from '@/components/site-context';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';

const TAB_ICON: Record<TabKey, LucideIcon> = {
  locations: MapPin,
  neighborhood: Compass,
  reserve: CalendarDays,
  contact: Mail,
};

function Brand() {
  const { setTab } = useSite();
  const { t } = useTranslation();
  return (
    <button
      onClick={() => setTab('locations')}
      aria-label={t('brand')}
      className="flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-primary shadow-[0_0_10px_var(--green-glow)]" />
      </span>
      <span className="font-mono text-sm font-semibold tracking-[0.22em] text-foreground">
        KIWI<span className="text-muted-foreground">HOUSE</span>
      </span>
    </button>
  );
}

function TabNav({ idPrefix, className }: { idPrefix: string; className?: string }) {
  const { tab, setTab } = useSite();
  const { t } = useTranslation();
  return (
    <div
      role="tablist"
      aria-label={t('header.menu')}
      className={cn('flex items-center gap-1', className)}
    >
      {TAB_ORDER.map((key) => {
        const Icon = TAB_ICON[key];
        const active = tab === key;
        return (
          <button
            key={key}
            role="tab"
            aria-selected={active}
            onClick={() => setTab(key)}
            className={cn(
              'relative flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
              active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={`${idPrefix}-tab-pill`}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-primary"
              />
            )}
            <Icon className="size-4" />
            <span>{t(`nav.${key}`)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SiteHeader() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Brand />
        <TabNav idPrefix="desktop" className="mx-auto hidden md:flex" />
        <div className="ml-auto flex items-center gap-0.5 md:ml-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast(t('header.login'), {
                description: t('header.loginSoon', {
                  defaultValue: 'Sign-in is coming soon.',
                }),
              })
            }
            className="ml-1.5 hidden gap-2 border-border/70 sm:inline-flex"
          >
            <LogIn className="size-4" />
            {t('header.login')}
          </Button>
        </div>
      </div>
      <div className="border-t border-border/50 md:hidden">
        <TabNav idPrefix="mobile" className="no-scrollbar overflow-x-auto px-3 py-2" />
      </div>
    </header>
  );
}
