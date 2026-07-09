'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Bus, Check, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useSite } from '@/components/site-context';
import { PROPERTIES, type Property, type PropertyId } from '@/lib/properties';
import { cn } from '@/lib/utils';

export function NeighborhoodTab() {
  const { t } = useTranslation();
  const { focusProperty } = useSite();
  const refs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (focusProperty && refs.current[focusProperty]) {
      refs.current[focusProperty]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusProperty]);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          {t('nav.neighborhood')}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t('neighborhood.title')}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{t('neighborhood.subtitle')}</p>
      </header>

      <div className="mt-12 space-y-16 lg:space-y-24">
        {PROPERTIES.map((property, i) => (
          <NeighborhoodBlock
            key={property.id}
            property={property}
            reversed={i % 2 === 1}
            highlighted={focusProperty === property.id}
            registerRef={(el) => {
              refs.current[property.id] = el;
            }}
          />
        ))}
      </div>
    </section>
  );
}

function NeighborhoodBlock({
  property,
  reversed,
  highlighted,
  registerRef,
}: {
  property: Property;
  reversed: boolean;
  highlighted: boolean;
  registerRef: (el: HTMLElement | null) => void;
}) {
  const { t } = useTranslation();
  const id: PropertyId = property.id;
  const paragraphs = t(`property.${id}.env`, { returnObjects: true }) as unknown as string[];
  const amenities = t(`property.${id}.amenities`, { returnObjects: true }) as unknown as string[];
  const transit = t(`property.${id}.transit`, { returnObjects: true }) as unknown as string[];

  return (
    <motion.article
      ref={registerRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'grid items-center gap-8 rounded-3xl lg:grid-cols-2 lg:gap-12',
        highlighted && 'ring-1 ring-primary/40',
      )}
    >
      <div className={cn('relative', reversed && 'lg:order-2')}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70">
          <Image
            src={property.images.living}
            alt={t(`property.${id}.name`)}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 p-5">
            <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-primary">
              <MapPin className="size-3.5" />
              {t(`property.${id}.district`)}
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-white">{t(`property.${id}.name`)}</h2>
          </div>
        </div>
      </div>

      <div className={cn('space-y-5', reversed && 'lg:order-1')}>
        <p className="text-base font-medium text-primary/90">{t(`property.${id}.tagline`)}</p>
        {paragraphs.map((p, idx) => (
          <p key={idx} className="leading-relaxed text-muted-foreground">
            {p}
          </p>
        ))}

        <div className="grid gap-6 pt-2 sm:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Sparkles className="size-4 text-primary" />
              {t('neighborhood.amenities')}
            </h3>
            <ul className="mt-3 space-y-2">
              {amenities.map((a) => (
                <li key={a} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Bus className="size-4 text-primary" />
              {t('neighborhood.transit')}
            </h3>
            <ul className="mt-3 space-y-2">
              {transit.map((tr) => (
                <li key={tr} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{tr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
