'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useMemo } from 'react';
import { useLocale } from 'next-intl';
import {
  CalendarCheck,
  Check,
  CreditCard,
  Gauge,
  Fuel,
  Cog,
  MessageCircle,
  Tag,
} from 'lucide-react';
import type { TempCarAd } from '@/lib/temp-car-ads';
import { SITE } from '@/lib/navigation';
import { payHref } from '@/lib/demo-payments';
import { CarMediaViewer } from '@/components/car-media-viewer';
import { CarCatalogPdfButton } from '@/components/car-catalog-pdf-button';
import { Money } from '@/components/money';
import { MarketAlertTicker } from '@/components/market-alert-ticker';
import { SoldBadge, SoldUiShell } from '@/components/sold-badge';

export function FeaturedCarAd({ car }: { car: TempCarAd }) {
  const locale = useLocale();
  const isEn = locale === 'en';

  // اسم السيارة بالإنجليزية دائماً
  const title = `${car.makeEn} ${car.modelEn} ${car.trimEn} ${car.year}`;
  const highlights = isEn ? car.highlightsEn : car.highlights;

  const waText = useMemo(() => {
    const msg = isEn
      ? `Hello, I'm interested in the temporary ad for ${car.makeEn} ${car.modelEn} ${car.trimEn} ${car.year}`
      : `مرحبا، مهتم بإعلان ${car.makeEn} ${car.modelEn} ${car.trimEn} ${car.year}`;
    return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  }, [car, isEn]);

  const mediaBits = [
    (car.gallery?.length || car.cover) ? (isEn ? 'Photos' : 'صور') : null,
    car.video ? (isEn ? 'Video' : 'فيديو') : null,
    car.vr360 ? 'VR 360°' : null,
    car.video360 ? (isEn ? 'Spin video' : 'فيديو تدوير') : null,
    car.spin360 && car.spin360.length >= 2 ? (isEn ? 'Spin' : 'تدوير') : null,
  ].filter(Boolean);

  return (
    <article className="relative overflow-hidden bg-transparent">
      {car.notForJordanMarket && !car.sold && <MarketAlertTicker />}
      <SoldUiShell sold={car.sold}>
        <div className="grid min-w-0 lg:grid-cols-2">
          <div className="relative min-w-0">
            <CarMediaViewer
              title={title}
              cover={car.cover}
              gallery={car.gallery}
              video={car.video}
              vr360={car.vr360}
              video360={car.video360}
              spin360={car.spin360}
              badge={isEn ? car.badgeEn : car.badge}
              year={car.year}
              isEn={isEn}
              sold={false}
            />
          </div>
          <div className="flex min-w-0 flex-col p-4 sm:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {car.sold ? (
                <span className="inline-flex w-fit items-center rounded-full border border-foreground/40 bg-foreground/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-foreground">
                  {isEn ? 'Sold' : 'مباع'}
                </span>
              ) : (
                <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                  <Tag className="h-3.5 w-3.5" />
                  {isEn ? 'Featured listing' : 'إعلان مميز'}
                </div>
              )}
            </div>


          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/70 sm:text-base">
            {isEn ? car.headlineEn : car.headline}
          </p>
          <p className="mt-2 text-sm text-foreground/55">{isEn ? car.summaryEn : car.summary}</p>

          <div className="mt-6">
            <div className="glass-shade rounded-2xl p-4">
              <p className="text-xs text-foreground/70">{isEn ? 'Price' : 'السعر'}</p>
              <p className="mt-1 text-xl font-bold text-foreground">
                <Money amount={car.cashPrice} baseCurrency={car.currency} />
              </p>
              <p className="mt-2 text-[11px] text-foreground/45">
                {isEn
                  ? 'Monthly installments are calculated below via Islamic banks.'
                  : 'القسط الشهري يُحسب أدناه عبر البنوك الإسلامية.'}
              </p>
            </div>
          </div>

          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-foreground/80">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-3">
            {car.sold ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="rounded-xl border border-foreground/40 bg-foreground/10 px-4 py-2.5 text-sm font-bold text-foreground">
                  {isEn ? 'This vehicle has been sold' : 'تم بيع هذه المركبة'}
                </p>
                <CarCatalogPdfButton car={car} />
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Link
                  href={payHref({ kind: 'deposit', ref: car.slug, label: `${car.makeEn} ${car.modelEn}` })}
                  className="inline-flex items-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
                >
                  <CreditCard className="h-4 w-4" />
                  {isEn ? 'Pay deposit' : 'ادفع عربوناً'}
                </Link>
                <Link
                  href={`/booking?carSlug=${encodeURIComponent(car.slug)}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
                >
                  <CalendarCheck className="h-4 w-4" />
                  {isEn ? 'Book viewing' : 'احجز معاينة'}
                </Link>
                <a
                  href={waText}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isEn ? 'WhatsApp' : 'واتساب'}
                </a>
                <CarCatalogPdfButton car={car} />
              </div>
            )}
            {!car.sold && (
              <p className="text-[11px] text-foreground/45">
                {isEn
                  ? 'Deposit holds the car (demo). Financing & official quotation are below. Catalog PDF has no prices.'
                  : 'العربون يحجز السيارة (تجريبي). التمويل وعرض السعر الرسمي في القسم أدناه. كتالوج PDF بدون أسعار.'}
              </p>
            )}
          </div>

          {mediaBits.length > 1 && (
            <div className="mt-6 flex items-center gap-2 text-xs text-foreground/45">
              <Gauge className="h-3.5 w-3.5" />
              {isEn ? `Media: ${mediaBits.join(' · ')}` : `الوسائط: ${mediaBits.join(' · ')}`}
            </div>
          )}
        </div>
        </div>

        <div className="border-t border-accent/15 px-6 py-5 sm:px-8">
          <h3 className="mb-3 text-sm font-bold text-foreground">{isEn ? 'Specifications' : 'المواصفات'}</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {car.specs.map((s) => (
              <div
                key={s.label}
                className="glass-panel flex items-center justify-between rounded-xl px-3 py-2 text-sm"
              >
                <span className="text-foreground/70">{isEn ? s.labelEn : s.label}</span>
                <span className="font-semibold text-foreground">{isEn ? s.valueEn : s.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-primary/55">
            <span className="inline-flex items-center gap-1">
              <Fuel className="h-3.5 w-3.5" />
              {isEn ? 'Inspected · Ready' : 'مفحوصة · جاهزة'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Cog className="h-3.5 w-3.5" />
              {isEn ? 'Demo listing for UI review' : 'إعلان تجريبي لمراجعة الواجهة'}
            </span>
          </div>
        </div>
      </SoldUiShell>
      {car.sold && (
        <div className="pointer-events-none absolute start-0 top-0 z-30 w-full p-4 sm:p-5 lg:w-1/2">
          <div className="relative aspect-[4/3]">
            <SoldBadge />
          </div>
        </div>
      )}
    </article>
  );
}

export function TempCarAdCards({ cars }: { cars: TempCarAd[] }) {
  const locale = useLocale();
  const isEn = locale === 'en';

  if (cars.length === 0) return null;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cars.map((car) => {
        const title = `${car.makeEn} ${car.modelEn} ${car.trimEn}`;
        const mediaBits = [
          car.gallery?.length || car.cover ? (isEn ? 'Photos' : 'صور') : null,
          car.video ? (isEn ? 'Video' : 'فيديو') : null,
          car.vr360 ? 'VR 360°' : null,
          car.video360 ? (isEn ? 'Spin video' : 'فيديو تدوير') : null,
          car.spin360 && car.spin360.length >= 2 ? (isEn ? 'Spin' : 'تدوير') : null,
        ].filter(Boolean);

        return (
          <Link
            key={car.id}
            href={`/cars/${car.slug}`}
            className="glass-card group relative block overflow-hidden"
          >
            <SoldUiShell sold={car.sold}>
              {car.notForJordanMarket && !car.sold && <MarketAlertTicker compact />}
              <div className="relative aspect-[4/3] bg-muted">
                <Image
                  src={car.cover}
                  alt={title}
                  fill
                  className="object-cover transition group-hover:scale-105"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
                {!car.sold && (
                  <span className="absolute start-3 top-3 rounded-full border border-ink bg-surface-soft px-2.5 py-1 text-[11px] font-bold text-ink">
                    {isEn ? car.badgeEn : car.badge}
                  </span>
                )}
                {mediaBits.length > 1 && !car.sold && (
                  <span className="absolute bottom-3 end-3 rounded-full border border-accent/40 bg-surface/85 px-2.5 py-1 text-[10px] font-semibold text-accent backdrop-blur">
                    {mediaBits.join(' · ')}
                  </span>
                )}
              </div>
              <div className="glass-card-info p-4">
                <h3 className="font-semibold text-foreground">
                  {title} <span className="text-primary/45">{car.year}</span>
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-primary/55">
                  {isEn ? car.summaryEn : car.summary}
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    {car.sold ? (
                      <p className="text-lg font-bold text-foreground">{isEn ? 'Sold' : 'مباع'}</p>
                    ) : (
                      <>
                        <p className="text-xs text-primary/55">{isEn ? 'Cash' : 'كاش'}</p>
                        <p className="text-lg font-bold text-primary">
                          <Money amount={car.cashPrice} baseCurrency={car.currency} />
                        </p>
                      </>
                    )}
                  </div>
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
      })}
    </div>
  );
}
