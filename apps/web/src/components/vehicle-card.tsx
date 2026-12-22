'use client';

import { CarImage } from '@/components/car-image';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { Money } from '@/components/money';
import { MarketAlertTicker } from '@/components/market-alert-ticker';
import { SoldBadge, SoldUiShell } from '@/components/sold-badge';

export type VehicleCardData = {
  href: string;
  cover: string;
  make: string;
  makeEn?: string;
  model: string;
  modelEn?: string;
  year: number;
  priceAmount?: number;
  priceCurrency?: string;
  priceLabel?: string;
  badge?: string;
  dateLabel?: string;
  notForJordanMarket?: boolean;
  sold?: boolean;
};

export function VehicleCard({ car }: { car: VehicleCardData }) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const make = car.makeEn || car.make;
  const model = car.modelEn || car.model;

  return (
    <Link
      href={car.href}
      className="group lux-card relative block overflow-hidden rounded-2xl lux-border transition duration-500 hover:-translate-y-1.5"
    >
      <SoldUiShell sold={car.sold}>
        {car.notForJordanMarket && !car.sold && <MarketAlertTicker compact />}
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-soft">
          <CarImage
            src={car.cover}
            alt={`${make} ${model} (${car.year})`}
            fill
            className="object-cover transition duration-700 group-hover:scale-105"
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
          />
        </div>
        <div className="bg-surface-soft px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60">{make}</p>
          <h3 className="font-display mt-1 text-xl font-bold leading-snug text-foreground">
            {model} <span className="text-foreground/70">({car.year})</span>
          </h3>
          <div className="mt-3 flex items-center justify-between gap-2">
            {car.sold ? (
              <p className="text-sm font-bold text-foreground">{isEn ? 'Sold' : 'مباع'}</p>
            ) : car.priceAmount != null ? (
              <p className="text-base font-bold tracking-wide text-foreground">
                <Money amount={car.priceAmount} baseCurrency={car.priceCurrency || 'JOD'} />
              </p>
            ) : car.priceLabel ? (
              <p className="text-base font-bold tracking-wide text-foreground">{car.priceLabel}</p>
            ) : (
              <p className="text-sm text-foreground/60">{isEn ? 'Private treaty' : 'السعر خاص'}</p>
            )}
            {car.dateLabel && !car.sold && (
              <p className="text-[11px] tracking-wide text-foreground/50">{car.dateLabel}</p>
            )}
          </div>
        </div>
      </SoldUiShell>
      {car.sold && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 aspect-[4/3]">
          <SoldBadge />
        </div>
      )}
    </Link>
  );
}
