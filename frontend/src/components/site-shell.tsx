'use client';

import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { SiteHeader } from '@/components/header/site-header';
import { SiteContext, type TabKey } from '@/components/site-context';
import { ContactTab } from '@/components/tabs/contact-tab';
import { LocationsTab } from '@/components/tabs/locations-tab';
import { NeighborhoodTab } from '@/components/tabs/neighborhood-tab';
import { ReserveTab } from '@/components/tabs/reserve-tab';
import { Toaster } from '@/components/ui/sonner';
import type { PropertyId } from '@/lib/properties';

const TAB_COMPONENTS: Record<TabKey, () => React.JSX.Element> = {
  locations: LocationsTab,
  neighborhood: NeighborhoodTab,
  reserve: ReserveTab,
  contact: ContactTab,
};

export function SiteShell() {
  const [tab, setTab] = useState<TabKey>('locations');
  const [focusProperty, setFocusProperty] = useState<PropertyId | null>(null);

  const goTo = useCallback((next: TabKey, property?: PropertyId) => {
    if (property) setFocusProperty(property);
    setTab(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const ActiveTab = TAB_COMPONENTS[tab];

  return (
    <SiteContext.Provider value={{ tab, setTab, focusProperty, setFocusProperty, goTo }}>
      <div className="relative flex min-h-dvh flex-col">
        <BackgroundFX />
        <SiteHeader />
        <main className="relative flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <ActiveTab />
            </motion.div>
          </AnimatePresence>
        </main>
        <SiteFooter />
        <Toaster position="bottom-right" />
      </div>
    </SiteContext.Provider>
  );
}

/** Ambient dark-tech backdrop that sits behind all content. */
function BackgroundFX() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div
        className="absolute -left-40 -top-40 size-[560px] rounded-full opacity-[0.13] blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--green) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -right-52 top-1/3 size-[520px] rounded-full opacity-[0.08] blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--coast) 0%, transparent 70%)' }}
      />
    </div>
  );
}

function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border/60 px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground">
          KIWI<span className="text-muted-foreground/60">HOUSE</span> · TAICHUNG
        </p>
        <p className="max-w-md text-xs text-muted-foreground/60">{t('tagline')}</p>
      </div>
    </footer>
  );
}
