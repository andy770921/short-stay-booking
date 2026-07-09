'use client';

import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { useSite } from '@/components/site-context';
import { formatCoordinates, getProperty, type PropertyId } from '@/lib/properties';

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export function PropertyPanel({ activeId }: { activeId: PropertyId | null }) {
  return (
    <div className="relative min-h-[440px] lg:min-h-[560px]">
      <AnimatePresence mode="wait">
        {activeId ? (
          <motion.div
            key={activeId}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.42, ease: EXPO_OUT }}
          >
            <PanelContent id={activeId} />
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <IdleState />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PanelContent({ id }: { id: PropertyId }) {
  const { t } = useTranslation();
  const { goTo } = useSite();
  const property = getProperty(id);
  const name = t(`property.${id}.name`);
  const amenities = t(`property.${id}.amenities`, { returnObjects: true }) as unknown as string[];

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/60 shadow-2xl backdrop-blur-sm">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={property.images.hero}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 44vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        {/* one-shot reveal sweep */}
        <motion.div
          initial={{ y: '-100%', opacity: 0.7 }}
          animate={{ y: '130%', opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-primary/30 to-transparent"
        />
        <div className="absolute bottom-0 left-0 p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            {t(`property.${id}.district`)}
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-white">{name}</h3>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <MapPin className="size-3.5 text-primary" />
          <span>{formatCoordinates(property.geo)}</span>
        </div>
        <p className="text-sm font-medium text-primary/90">{t(`property.${id}.tagline`)}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{t(`property.${id}.short`)}</p>
        <div className="flex flex-wrap gap-2">
          {amenities.slice(0, 4).map((a) => (
            <span
              key={a}
              className="rounded-full border border-border/70 bg-secondary/50 px-2.5 py-1 font-mono text-[11px] text-secondary-foreground/80"
            >
              {a}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button onClick={() => goTo('reserve', id)} className="gap-2">
            {t('locations.reserveNow')}
            <ArrowRight className="size-4" />
          </Button>
          <Button variant="outline" onClick={() => goTo('neighborhood', id)}>
            {t('locations.viewNeighborhood')}
          </Button>
        </div>
      </div>
    </div>
  );
}

function IdleState() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[440px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/25 p-8 text-center lg:min-h-[560px]">
      <span className="relative flex size-4">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-50" />
        <span className="relative inline-flex size-4 rounded-full bg-primary shadow-[0_0_16px_var(--green-glow)]" />
      </span>
      <h3 className="mt-6 font-mono text-sm uppercase tracking-[0.22em] text-muted-foreground">
        {t('locations.idleTitle')}
      </h3>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground/70">{t('locations.idlePrompt')}</p>
    </div>
  );
}
