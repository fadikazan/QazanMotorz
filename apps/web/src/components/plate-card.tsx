'use client';

import { useLocale, useTranslations } from 'next-intl';
import { CreditCard, MessageCircle, Package } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { JordanPlate } from '@/components/jordan-plate';
import { Money } from '@/components/money';
import { SITE } from '@/lib/navigation';
import { payHref, plateReserveAmount } from '@/lib/demo-payments';
import { PayLink } from '@/components/pay-link';
import { digitLengthLabel, type PlateDigitLength, type PlateListing } from '@/lib/plates';

export type PlateBundleCar = {
  id: string;
  title: string;
  bundlePrice: number;
  currency: string;
};

function formatListedAt(iso: string) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-GB', {
    numberingSystem: 'latn',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function PlateCard({
  plate,
  bundleCar,
}: {
  plate: PlateListing;
  /** سيارة مربوطة بباقة هذا الرقم */
  bundleCar?: PlateBundleCar | null;
}) {
  const t = useTranslations('plates');
  const locale = useLocale();
  const isEn = locale === 'en';
  const len = plate.digits.length as PlateDigitLength;
  const reserve = plateReserveAmount(plate.price);

  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    isEn
      ? `Hello, I'm interested in plate ${plate.number}`
      : `مرحبا، مهتم برقم اللوحة ${plate.number}`,
  )}`;

  return (
    <article
      className={`glass-card group relative flex flex-col overflow-hidden ${
        plate.sold ? 'opacity-90' : ''
      }`}
    >
      <div className="relative border-b border-accent/10 px-4 pb-3 pt-4">
        <JordanPlate
          code={plate.code}
          digits={plate.digits}
          sold={plate.sold}
          soldLabel={isEn ? 'Sold' : 'مباع'}
        />
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-white/12 bg-black/35 px-2.5 py-0.5 text-[10px] font-bold text-foreground/80">
            {t('code')}: {plate.code}
          </span>
          {[2, 3, 4, 5].includes(len) && (
            <span className="rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent">
              {digitLengthLabel(len as PlateDigitLength, isEn)}
            </span>
          )}
        </div>
      </div>
      <div className="glass-card-info flex flex-1 flex-col px-4 pb-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h2
            className="font-display text-xl font-bold tracking-wide text-foreground"
            dir="ltr"
          >
            {plate.number}
          </h2>
          {plate.sold ? (
            <span className="shrink-0 rounded-full border border-white/20 bg-black/30 px-2.5 py-0.5 text-[10px] font-black uppercase text-foreground">
              {t('sold')}
            </span>
          ) : (
            <span className="shrink-0 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent">
              {t('available')}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-foreground/55">
          {t('listed')}: {formatListedAt(plate.listedAt)}
        </p>
        {(plate.noteAr || plate.noteEn) && (
          <p className="mt-2 text-sm text-foreground/70">
            {isEn ? plate.noteEn : plate.noteAr}
          </p>
        )}
        {bundleCar && !plate.sold && (
          <Link
            href={`/inventory/${bundleCar.id}`}
            className="mt-3 flex items-start gap-2 rounded-xl border border-accent/25 bg-black/30 px-3 py-2.5 transition hover:border-accent/50"
          >
            <Package className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span className="min-w-0 text-xs leading-snug">
              <span className="block font-bold text-accent">
                {isEn ? 'Available in a car bundle' : 'متوفر ضمن باقة مع سيارة'}
              </span>
              <span className="mt-0.5 block truncate text-foreground/70">{bundleCar.title}</span>
              <span className="mt-0.5 block font-semibold text-foreground">
                {isEn ? 'Bundle' : 'الباقة'}:{' '}
                <Money amount={bundleCar.bundlePrice} baseCurrency={bundleCar.currency} />
              </span>
            </span>
          </Link>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/5 pt-3.5">
          {plate.sold ? (
            <p className="text-lg font-bold text-foreground">{t('sold')}</p>
          ) : (
            <div>
              <p className="text-[11px] text-foreground/50">{t('price')}</p>
              <p className="text-xl font-bold text-attention">
                <Money amount={plate.price} baseCurrency={plate.currency} />
              </p>
            </div>
          )}
          {!plate.sold && (
            <div className="flex flex-col items-end gap-1.5">
              <PayLink
                href={payHref({
                  kind: 'plate',
                  ref: plate.id,
                  amount: reserve,
                  label: plate.number,
                })}
                isEn={isEn}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-bold text-black hover:opacity-90"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {t('reserve')}
              </PayLink>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-foreground/60 hover:text-accent"
              >
                <MessageCircle className="h-3 w-3" />
                {t('inquire')}
              </a>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
