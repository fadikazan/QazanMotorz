'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { getCars, type CarListResponse } from '@/lib/api';
import { CarCard } from '@/components/car-card';
import { activeTempCarAds } from '@/lib/temp-car-ads';

type Car = CarListResponse['data'][number];

export function InventoryGrid({ sold = false }: { sold?: boolean }) {
  const t = useTranslations('inventory');
  const searchParams = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';
  const urlMake = searchParams.get('make') ?? '';
  const urlYear = searchParams.get('year') ?? '';
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const tempMatches = useMemo(() => {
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
  }, [urlMake, urlQ, urlYear, sold]);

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
    })
      .then((res) => setCars(res.data.filter((c) => (c.status === 'sold') === sold)))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, [urlQ, urlMake, urlYear, sold]);

  const total = cars.length + tempMatches.length;

  return (
    <>
      {!loading && total > 0 && (
        <p className="mb-4 text-sm text-primary/55">{t('results', { count: total })}</p>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : total > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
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
