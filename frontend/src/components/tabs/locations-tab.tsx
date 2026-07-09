'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { PropertyPanel } from '@/features/locations/property-panel';
import { TaiwanMap } from '@/features/locations/taiwan-map';
import type { PropertyId } from '@/lib/properties';

export function LocationsTab() {
  const { t } = useTranslation();
  const [hoveredId, setHoveredId] = useState<PropertyId | null>(null);
  const [selectedId, setSelectedId] = useState<PropertyId | null>(null);
  const activeId = hoveredId ?? selectedId;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">{t('brand')}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {t('locations.title')}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{t('locations.subtitle')}</p>
      </motion.header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="relative mx-auto aspect-[760/1000] w-full max-w-[400px] lg:max-w-[460px]">
            <div className="absolute inset-0">
              <TaiwanMap
                hoveredId={hoveredId}
                selectedId={selectedId}
                onHover={setHoveredId}
                onSelect={setSelectedId}
              />
            </div>
          </div>
          <p className="mt-4 text-center font-mono text-xs text-muted-foreground/70 lg:text-left">
            {t('locations.hint')}
          </p>
        </div>

        <PropertyPanel activeId={activeId} />
      </div>
    </section>
  );
}
