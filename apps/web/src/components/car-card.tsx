'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { formatNumber, formatPrice } from '@/lib/utils';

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
  };
}

export function CarCard({ car }: CarCardProps) {
  const t = useTranslations('inventory');

  return (
    <Link
      href={`/inventory/${car.id}`}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        {car.cover ? (
          <Image
            src={car.cover}
            alt={car.title}
            fill
            className="object-cover transition group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">No image</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-foreground">{car.title}</h3>
        <p className="mt-1 text-sm text-slate-500">
          {car.year} · {formatNumber(car.mileage)} km
        </p>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-xs text-slate-500">{t('cashPrice')}</p>
            <p className="text-lg font-bold text-primary">
              {formatPrice(car.cashPrice, car.currency)}
            </p>
          </div>
          {car.monthlyInstallment && (
            <div className="text-left">
              <p className="text-xs text-slate-500">{t('monthlyFrom')}</p>
              <p className="text-sm font-semibold text-accent">
                {formatPrice(car.monthlyInstallment, car.currency)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
