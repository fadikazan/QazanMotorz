'use client';

import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarCheck, FileText, Gauge, MapPin } from 'lucide-react';
import { ShortlistButtons } from '@/components/shortlist-buttons';
import { formatMileage } from '@/lib/utils';
import { Money } from '@/components/money';
import { ReservedBadge, SoldBadge, SoldUiShell } from '@/components/sold-badge';
import { localizePlaceCopy } from '@/lib/localize-car-copy';
import { localizeCarTitle } from '@/lib/car-brands';

const NEW_LISTING_MS = 14 * 24 * 60 * 60 * 1000;

interface CarCardProps {
  car: {
    id: string;
    title: string;
    year: number;
    mileage: number;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    status?: string;
    badge?: string | null;
    listedAt?: string | null;
    hasCarseer?: boolean;
    branch?: {
      name?: string;
      address?: string | null;
    } | null;
  };
  /** رابط مخصّص (للسيارات القديمة /cars/slug) */
  href?: string;
  /** إظهار زر احجز معاينة أسفل البطاقة */
  showBookCta?: boolean;
  /** إظهار تاريخ النشر (قسم وصلت حديثاً) */
  showListedDate?: boolean;
}

export function CarCard({ car, href, showBookCta = true, showListedDate = false }: CarCardProps) {
  const t = useTranslations('inventory');
  const tCar = useTranslations('car');
  const locale = useLocale();
  const isEn = locale === 'en';
  const sold = car.status === 'sold';
  const reserved = car.status === 'reserved';
  const link = href ?? `/inventory/${car.id}`;
  const isNew =
    !sold &&
    !reserved &&
    car.listedAt != null &&
    Date.now() - new Date(car.listedAt).getTime() < NEW_LISTING_MS;
  const badge = !sold && !reserved ? car.badge?.trim() : null;
  const locationLabel = car.branch?.name
    ? (() => {
        const name = localizePlaceCopy(car.branch.name, isEn);
        const address = localizePlaceCopy(car.branch.address ?? null, isEn);
        return address ? `${name} — ${address}` : name;
      })()
    : null;

  const displayTitle = localizeCarTitle(
    car.title.replace(new RegExp(`\\s*${car.year}\\s*$`), '').trim() || car.title,
    isEn,
  );

  return (
    <article className="glass-card group flex flex-col overflow-hidden">
      <SoldUiShell sold={sold}>
        <Link href={link} className="flex flex-1 flex-col outline-none">
          <div className="relative aspect-[4/3] overflow-hidden bg-black/40">
            {car.cover ? (
              <Image
                src={car.cover}
                alt={car.title}
                fill
                className={`object-cover transition duration-300 group-hover:scale-[1.03] ${sold ? 'car-sold-desaturate' : ''}`}
                sizes="(max-width:768px) 100vw, 25vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-primary/45">
                <Gauge className="h-10 w-10 opacity-40" />
              </div>
            )}
            {sold && <SoldBadge />}
            {reserved && <ReservedBadge />}
            {car.year > 0 && (
              <span className="absolute start-3 top-3 z-20 rounded-lg border border-accent/40 bg-black/55 px-2.5 py-1 text-xs font-bold text-accent">
                {car.year}
              </span>
            )}
            {car.hasCarseer && !sold && (
              <span className="absolute end-3 top-3 z-20 inline-flex items-center gap-1 rounded-lg border border-attention/60 bg-black/60 px-2 py-1 text-[11px] font-bold text-attention">
                <FileText className="h-3.5 w-3.5" />
                {isEn ? 'Carseer report' : 'تقرير Carseer متوفر'}
              </span>
            )}
            {(isNew || badge) && (
              <div className="absolute bottom-3 start-3 z-20 flex flex-wrap gap-1.5">
                {isNew && (
                  <span className="rounded-full bg-attention px-2.5 py-1 text-[11px] font-black text-white shadow-[0_0_16px_-4px_rgba(217,119,87,0.9)]">
                    {isEn ? 'New' : 'وصلت حديثاً'}
                  </span>
                )}
                {badge && (
                  <span className="rounded-full border border-[#f0a183]/70 bg-attention/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                    {badge}
                  </span>
                )}
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
          </div>
          <div className="glass-card-info flex flex-1 flex-col border-t border-accent/10 px-4 pb-3 pt-3.5">
            <h3 className="line-clamp-2 font-semibold text-foreground group-hover:text-accent">
              {displayTitle}
            </h3>
            <p className="mt-1 text-sm text-foreground/55">
              <span className="font-semibold text-foreground/75">
                {isEn ? `Year ${car.year}` : `سنة الصنع ${car.year}`}
              </span>
              <span className="mx-1.5 text-foreground/30">·</span>
              {formatMileage(car.mileage, isEn)}
            </p>
            {showListedDate && car.listedAt && (
              <p className="mt-1 text-xs font-semibold text-attention">
                {isEn ? 'Listed ' : 'نُشرت '}
                {new Date(car.listedAt).toLocaleDateString(isEn ? 'en-GB' : 'ar-JO', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            )}
            {locationLabel && (
              <p className="mt-1.5 flex items-start gap-1 text-xs text-accent/90">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-2">{locationLabel}</span>
              </p>
            )}
            {sold ? (
              <p className="mt-auto pt-4 text-sm font-bold text-foreground">
                {isEn ? 'Sold' : 'مباع'}
              </p>
            ) : reserved ? (
              <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/5 pt-3.5">
                <div>
                  <p className="text-[11px] text-foreground/50">{t('cashPrice')}</p>
                  <p className="text-lg font-bold text-attention">
                    {car.cashPrice > 0 ? (
                      <Money amount={car.cashPrice} baseCurrency={car.currency} />
                    ) : (
                      t('priceOnRequest')
                    )}
                  </p>
                </div>
                <span className="rounded-lg border border-attention/60 bg-attention/15 px-2.5 py-1.5 text-xs font-bold text-attention">
                  {isEn ? 'Reserved' : 'محجوزة'}
                </span>
              </div>
            ) : (
              <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/5 pt-3.5">
                <div>
                  <p className="text-[11px] text-foreground/50">{t('cashPrice')}</p>
                  <p className="text-lg font-bold text-attention">
                    {car.cashPrice > 0 ? (
                      <Money amount={car.cashPrice} baseCurrency={car.currency} />
                    ) : (
                      t('priceOnRequest')
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Link>
        {!sold && (showBookCta || !href) && (
          <div className="flex gap-2 border-t border-accent/10 px-3 pb-3 pt-3">
            {showBookCta && (
              <Link
                href={`/booking?carId=${encodeURIComponent(car.id)}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-accent/50 bg-accent/15 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-black"
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                {tCar('book')}
              </Link>
            )}
            {!href && (
              <div className={showBookCta ? '' : 'ms-auto'}>
                <ShortlistButtons
                  id={car.id}
                  car={{ price: car.cashPrice, title: car.title, cover: car.cover }}
                />
              </div>
            )}
          </div>
        )}
      </SoldUiShell>
    </article>
  );
}
