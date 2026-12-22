'use client';

import { Link } from '@/i18n/navigation';
import { CarImage } from '@/components/car-image';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarCheck, FileText, Gauge, MapPin, MessageCircle, Phone } from 'lucide-react';
import { viewingLocationLabel, type Branch } from '@/components/viewing-location';
import { ShortlistButtons } from '@/components/shortlist-buttons';
import { formatMileage } from '@/lib/utils';
import { FUEL_LABELS } from '@/lib/car-extras';
import { SITE } from '@/lib/navigation';
import { showroomContact } from '@/lib/showroom';
import { Money } from '@/components/money';
import { ReservedBadge, SoldBadge, SoldUiShell } from '@/components/sold-badge';

const NEW_LISTING_MS = 14 * 24 * 60 * 60 * 1000;

interface CarCardProps {
  car: {
    id: string;
    title: string;
    year: number;
    mileage: number;
    zeroKm?: boolean;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    fuelType?: string;
    status?: string;
    badge?: string | null;
    listedAt?: string | null;
    hasCarseer?: boolean;
    branch?: Branch;
    showroomService?: string | null;
  };
  /** رابط مخصّص (للسيارات القديمة /cars/slug) */
  href?: string;
  /** إظهار زر احجز معاينة أسفل البطاقة */
  showBookCta?: boolean;
  /** إظهار تاريخ النشر (قسم وصلت حديثاً) */
  showListedDate?: boolean;
  /** إخفاء مكان المعاينة حين يُعرض مرة واحدة فوق القائمة */
  hideLocation?: boolean;
}

export function CarCard({
  car,
  href,
  showBookCta = true,
  showListedDate = false,
  hideLocation = false,
}: CarCardProps) {
  const t = useTranslations('inventory');
  const tCar = useTranslations('car');
  const isEn = useLocale() === 'en';
  const sold = car.status === 'sold';
  const reserved = car.status === 'reserved';
  const hasPrice = car.cashPrice > 0;
  const link = href ?? `/inventory/${car.id}`;
  const isNew =
    !sold &&
    !reserved &&
    car.listedAt != null &&
    Date.now() - new Date(car.listedAt).getTime() < NEW_LISTING_MS;
  const badge = !sold && !reserved ? car.badge?.trim() : null;
  const locationLabel = hideLocation ? null : viewingLocationLabel(car.branch, isEn);
  const displayTitle = car.title.replace(new RegExp(`\\s*${car.year}\\s*$`), '').trim() || car.title;
  const fuel = car.fuelType ? FUEL_LABELS[car.fuelType] : undefined;
  const meta = [
    car.year > 0 ? String(car.year) : null,
    car.mileage > 0 || car.zeroKm
      ? formatMileage(car.mileage, isEn, car.zeroKm)
      : isEn
        ? 'Mileage not specified'
        : 'الممشى غير محدد',
    fuel ? (isEn ? fuel.en : fuel.ar) : null,
  ].filter(Boolean);
  /** إعلان مجاني: التواصل مع المعرض مباشرة */
  const showroom = showroomContact(car);
  const waNumber = showroom ? showroom.waNumber : SITE.whatsapp;
  const askPriceHref = !waNumber
    ? showroom!.callHref
    : `https://wa.me/${waNumber}?text=${encodeURIComponent(
    isEn
      ? `Hello, what is the price of ${displayTitle} ${car.year}?\n${SITE.website}/en${link}`
      : `مرحباً، بدي أسأل عن سعر ${displayTitle} ${car.year}\n${SITE.website}${link}`,
  )}`;

  return (
    <article className="glass-card group flex flex-col overflow-hidden">
      <SoldUiShell sold={sold}>
        <Link href={link} className="flex flex-1 flex-col outline-none">
          <div className="relative aspect-[4/3] overflow-hidden bg-black/40">
            {car.cover ? (
              <CarImage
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
          </div>
          <div className="glass-card-info flex flex-1 flex-col border-t border-accent/10 px-4 pb-2 pt-3.5">
            <h3 dir="ltr" className="line-clamp-1 text-start font-bold text-foreground group-hover:text-accent">
              {displayTitle}
            </h3>
            <p className="mt-1 text-sm text-foreground/65">
              {meta.map((m, i) => (
                <span key={i}>
                  {i > 0 && <span className="mx-1.5 text-foreground/30">·</span>}
                  {m}
                </span>
              ))}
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
              <p className="mt-1.5 flex items-start gap-1 text-xs text-foreground/60">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">{locationLabel}</span>
              </p>
            )}
          </div>
        </Link>
        <div className="flex min-h-[3.25rem] items-center justify-between gap-2 px-4 pb-3">
          {sold ? (
            <p className="text-sm font-bold text-foreground">{isEn ? 'Sold' : 'مباع'}</p>
          ) : hasPrice ? (
            <p className="text-xl font-bold text-attention">
              <Money amount={car.cashPrice} baseCurrency={car.currency} />
            </p>
          ) : (
            <>
              <p className="text-xs text-foreground/55">
                {t('cashPrice')} {t('priceOnRequest')}
              </p>
              <a
                href={askPriceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {isEn ? 'Ask for price' : 'اسأل عن السعر'}
              </a>
            </>
          )}
          {reserved && (
            <span className="rounded-lg border border-attention/60 bg-attention/15 px-2.5 py-1.5 text-xs font-bold text-attention">
              {isEn ? 'Reserved' : 'محجوزة'}
            </span>
          )}
        </div>
        {!sold && (showBookCta || !href) && (
          <div className="flex gap-2 border-t border-accent/10 px-3 pb-3 pt-3">
            {showBookCta && showroom && (
              <a
                href={showroom.callHref}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-accent/50 bg-accent/15 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-black"
              >
                <Phone className="h-3.5 w-3.5" />
                {isEn ? 'Call the showroom' : 'اتصل بالمعرض'}
              </a>
            )}
            {showBookCta && !showroom && (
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
