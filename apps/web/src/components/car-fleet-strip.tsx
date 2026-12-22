'use client';

import { CarImage } from '@/components/car-image';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { Money } from '@/components/money';
import { SoldBadge, SoldUiShell } from '@/components/sold-badge';
import type { TempCarAd } from '@/lib/temp-car-ads';

export function CarFleetStrip({ cars, activeSlug }: { cars: TempCarAd[]; activeSlug: string }) {
  const locale = useLocale();
  const isEn = locale === 'en';

  return (
    <div className="glass-shade mt-10 rounded-2xl p-4 sm:p-5">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-accent/80">
        {isEn ? 'Browse fleet' : 'تصفّح المجموعة'}
      </p>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {cars.map((c) => {
          const active = c.slug === activeSlug;
          const title = `${c.makeEn} ${c.modelEn}`;
          return (
            <Link
              key={c.id}
              href={`/cars/${c.slug}`}
              scroll
              className={`relative w-[148px] shrink-0 overflow-hidden rounded-xl border transition ${
                active ? 'border-accent ring-2 ring-accent/40' : 'border-foreground/15 hover:border-accent/50'
              }`}
            >
              <SoldUiShell sold={c.sold}>
                {!c.sold && c.notForJordanMarket ? (
                  <div className="bg-accent px-1 py-0.5 text-center text-[8px] font-black uppercase tracking-wide text-black">
                    {isEn ? 'Non-JO' : 'غير أردني'}
                  </div>
                ) : null}
                <div className="relative aspect-[16/10] bg-muted">
                  <CarImage
                    src={c.cover}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="148px"
                  />
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 bg-accent/90 py-0.5 text-center text-[10px] font-bold text-primary-foreground">
                      {isEn ? 'Selected' : 'المحددة'}
                    </span>
                  )}
                </div>
                <div className="bg-surface px-2 py-1.5">
                  <p className="truncate text-xs font-semibold text-foreground">{title}</p>
                  <p className="truncate text-[10px] text-foreground/55">
                    {c.sold ? (
                      <span className="font-bold text-foreground">{isEn ? 'Sold' : 'مباع'}</span>
                    ) : (
                      <Money amount={c.cashPrice} baseCurrency={c.currency} />
                    )}
                  </p>
                </div>
              </SoldUiShell>
              {c.sold && (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-30 aspect-[16/10]">
                  <SoldBadge compact />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
