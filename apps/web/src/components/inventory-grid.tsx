'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CarImage } from '@/components/car-image';
import { useLocale, useTranslations } from 'next-intl';
import { getCars, type CarListResponse } from '@/lib/api';
import { CarCard } from '@/components/car-card';
import { ViewingLocationNote, commonViewingLocation } from '@/components/viewing-location';
import { activeTempCarAds } from '@/lib/temp-car-ads';
import { FILTER_KEYS } from '@/components/inventory-filters';

/** مفاتيح الرابط ← معاملات الـ API */
const API_PARAM: Record<(typeof FILTER_KEYS)[number], string> = {
  model: 'model',
  yearMin: 'yearMin',
  yearMax: 'yearMax',
  priceMin: 'priceMin',
  priceMax: 'priceMax',
  kmMin: 'mileageMin',
  kmMax: 'mileageMax',
  fuel: 'fuel',
  body: 'bodyType',
  origin: 'origin',
  licensed: 'licensed',
  customs: 'customs',
  insurance: 'insurance',
  payment: 'payment',
};

type Car = CarListResponse['data'][number];

/** «من ذاكرة قازان»: صورة + الموديل + السنة فقط — بلا سعر ولا بيانات مشتري */
export function MemoryTile({ title, year, cover }: { title: string; year: number; cover: string | null }) {
  const name = title.replace(new RegExp(`\\s*${year}\\s*$`), '').trim() || title;
  return (
    <figure className="glass-card overflow-hidden">
      <div className="relative aspect-[4/3] bg-black/40">
        {cover && <CarImage src={cover} alt={name} fill className="object-cover grayscale" sizes="(max-width:768px) 50vw, 25vw" />}
      </div>
      <figcaption className="px-3 py-2.5">
        <p className="line-clamp-1 text-sm font-bold text-foreground">{name}</p>
        <p className="text-xs text-foreground/60">{year}</p>
      </figcaption>
    </figure>
  );
}

export function InventoryGrid({ sold = false }: { sold?: boolean }) {
  const t = useTranslations('inventory');
  const searchParams = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';
  const urlMake = searchParams.get('make') ?? '';
  const urlYear = searchParams.get('year') ?? '';
  const advanced = sold
    ? ''
    : FILTER_KEYS.filter((k) => searchParams.get(k))
        .map((k) => `${API_PARAM[k]}=${searchParams.get(k)}`)
        .join('&');
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const tempMatches = useMemo(() => {
    if (advanced) return [];
    const all = activeTempCarAds().filter((car) => Boolean(car.sold) === sold);
    const make = urlMake.trim().toLowerCase();
    const q = urlQ.trim().toLowerCase();
    const year = urlYear.trim() ? Number(urlYear) : null;

    return all.filter((car) => {
      const hay = `${car.make} ${car.makeEn} ${car.model} ${car.modelEn} ${car.trim}`.toLowerCase();
      if (make && !hay.includes(make) && car.makeEn.toLowerCase() !== make) {
        if (
          !car.makeEn.toLowerCase().includes(make) &&
          !make.includes(car.makeEn.toLowerCase().split('-')[0] ?? '')
        ) {
          return false;
        }
      }
      if (q && !hay.includes(q)) return false;
      if (year != null && Number.isFinite(year) && car.year !== year) return false;
      return true;
    });
  }, [urlMake, urlQ, urlYear, sold, advanced]);

  useEffect(() => {
    setLoading(true);
    const search = sold ? '' : urlQ.trim();
    const make = sold ? '' : urlMake;
    const yearNum = !sold && urlYear.trim() ? Number(urlYear) : NaN;
    getCars({
      limit: sold ? '100' : '48',
      status: sold ? 'sold' : 'all',
      ...(search && { search }),
      ...(make && { make }),
      ...(Number.isFinite(yearNum) && {
        yearMin: String(yearNum),
        yearMax: String(yearNum),
      }),
      ...Object.fromEntries(new URLSearchParams(advanced)),
    })
      .then((res) => setCars(res.data.filter((c) => (c.status === 'sold') === sold)))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, [urlQ, urlMake, urlYear, sold, advanced]);

  const total = cars.length + tempMatches.length;
  const isEn = useLocale() === 'en';
  const viewingLocation = sold ? null : commonViewingLocation(cars, isEn);

  return (
    <>
      {!loading && total > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-primary/55">{t('results', { count: total })}</p>
          {viewingLocation && <ViewingLocationNote {...viewingLocation} isEn={isEn} />}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : sold && total > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ...cars.map((c) => ({ id: c.id, title: c.title, year: c.year, cover: c.cover })),
            ...tempMatches.map((c) => ({
              id: c.id,
              title: `${c.makeEn} ${c.modelEn} ${c.year}`,
              year: c.year,
              cover: c.cover,
            })),
          ].map((c) => (
            <MemoryTile key={c.id} {...c} />
          ))}
        </div>
      ) : total > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} hideLocation={Boolean(viewingLocation)} />
          ))}
          {tempMatches.map((car) => (
            <CarCard
              key={car.id}
              href={`/cars/${car.slug}`}
              car={{
                id: car.id,
                title: `${car.makeEn} ${car.modelEn} ${car.trimEn}`,
                year: car.year,
                mileage: car.mileage ?? 0,
                cashPrice: car.cashPrice,
                currency: car.currency,
                monthlyInstallment: car.monthlyFrom,
                cover: car.cover,
                status: car.sold ? 'sold' : 'available',
              }}
            />
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-primary/55">{t('noResults')}</p>
      )}
    </>
  );
}
