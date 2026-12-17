'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { getCars, type CarListResponse } from '@/lib/api';
import { CarCard } from '@/components/car-card';
import { activeTempCarAds } from '@/lib/temp-car-ads';

type Car = CarListResponse['data'][number];

export function InventoryGrid() {
  const t = useTranslations('inventory');
  const searchParams = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';
  const urlMake = searchParams.get('make') ?? '';
  const urlYear = searchParams.get('year') ?? '';
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const hasFilters = Boolean(urlQ.trim() || urlMake.trim() || urlYear.trim());

  const tempMatches = useMemo(() => {
    const all = activeTempCarAds();
    const make = urlMake.trim().toLowerCase();
    const q = urlQ.trim().toLowerCase();
    const year = urlYear.trim() ? Number(urlYear) : null;

    return all.filter((car) => {
      if (hasFilters && car.sold) return false;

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
  }, [urlMake, urlQ, urlYear, hasFilters]);

  useEffect(() => {
    setLoading(true);
    const search = urlQ.trim();
    const yearNum = urlYear.trim() ? Number(urlYear) : NaN;
    getCars({
      limit: '48',
      status: 'all',
      ...(search && { search }),
      ...(urlMake && { make: urlMake }),
      ...(Number.isFinite(yearNum) && {
        yearMin: String(yearNum),
        yearMax: String(yearNum),
      }),
    })
      .then((res) => setCars(res.data))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, [urlQ, urlMake, urlYear]);

  const { activeApi, soldApi, activeTemp, soldTemp } = useMemo(() => {
    return {
      activeApi: cars.filter((c) => c.status !== 'sold'),
      soldApi: hasFilters ? [] : cars.filter((c) => c.status === 'sold'),
      activeTemp: tempMatches.filter((c) => !c.sold),
      soldTemp: tempMatches.filter((c) => c.sold),
    };
  }, [cars, tempMatches, hasFilters]);

  const total = activeApi.length + soldApi.length + activeTemp.length + soldTemp.length;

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
          {activeApi.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
          {activeTemp.map((car) => (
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
          {soldApi.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
          {soldTemp.map((car) => (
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
                status: 'sold',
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
