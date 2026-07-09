'use client';

import { useEffect, useMemo, useState } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { CalendarDays, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSite } from '@/components/site-context';
import { PROPERTIES, PRICE_PER_NIGHT, type PropertyId } from '@/lib/properties';

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

export function ReserveTab() {
  const { t, i18n } = useTranslation();
  const { focusProperty } = useSite();
  const isDesktop = useIsDesktop();

  const [propertyId, setPropertyId] = useState<PropertyId>(focusProperty ?? PROPERTIES[0].id);
  const [range, setRange] = useState<DateRange | undefined>();

  useEffect(() => {
    if (focusProperty) setPropertyId(focusProperty);
  }, [focusProperty]);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const nights = range?.from && range?.to ? differenceInCalendarDays(range.to, range.from) : 0;
  const total = nights * PRICE_PER_NIGHT;
  const canConfirm = nights > 0;

  const currency = (n: number) => `${t('common.currency')}${n.toLocaleString(i18n.language)}`;
  const fmtDate = (d?: Date) => (d ? d.toLocaleDateString(i18n.language) : '—');

  const onConfirm = () => {
    if (!range?.from || !range?.to) return;
    // No backend in this release — log the reservation intent.
    // eslint-disable-next-line no-console
    console.log('[KIWI House] reservation', {
      property: propertyId,
      propertyName: t(`property.${propertyId}.name`, { lng: 'en' }),
      from: range.from.toISOString(),
      to: range.to.toISOString(),
      nights,
      pricePerNight: PRICE_PER_NIGHT,
      total,
      currency: 'TWD',
    });
    toast.success(t('reserve.confirmed'), {
      description: `${t(`property.${propertyId}.name`)} · ${fmtDate(range.from)} → ${fmtDate(
        range.to,
      )} · ${currency(total)}`,
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          {t('nav.reserve')}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t('reserve.title')}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{t('reserve.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">{t('reserve.property')}</label>
            <Select value={propertyId} onValueChange={(v) => setPropertyId(v as PropertyId)}>
              <SelectTrigger className="w-full sm:max-w-sm">
                <SelectValue placeholder={t('reserve.selectProperty')} />
              </SelectTrigger>
              <SelectContent>
                {PROPERTIES.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {t(`property.${p.id}.name`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">{t('reserve.dates')}</label>
            <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card/50 p-2">
              <Calendar
                mode="range"
                numberOfMonths={isDesktop ? 2 : 1}
                selected={range}
                onSelect={setRange}
                disabled={{ before: today }}
                defaultMonth={today}
                className="bg-transparent"
              />
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CalendarDays className="size-4 text-primary" />
              {t(`property.${propertyId}.name`)}
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <Row label={t('reserve.checkin')} value={fmtDate(range?.from)} />
              <Row label={t('reserve.checkout')} value={fmtDate(range?.to)} />
              <Row
                label={t('reserve.nights')}
                value={nights > 0 ? t('reserve.night', { count: nights }) : '—'}
              />
              <Row label={t('reserve.perNight')} value={currency(PRICE_PER_NIGHT)} />
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-border/60 pt-4">
              <span className="text-sm text-muted-foreground">{t('reserve.total')}</span>
              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                {currency(total)}
              </span>
            </div>

            <Button
              onClick={onConfirm}
              disabled={!canConfirm}
              className="mt-5 w-full gap-2"
              size="lg"
            >
              <Check className="size-4" />
              {t('reserve.confirm')}
            </Button>
            {!canConfirm && (
              <p className="mt-3 text-center text-xs text-muted-foreground/70">
                {t('reserve.summaryEmpty')}
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
