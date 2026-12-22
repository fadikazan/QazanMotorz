'use client';

import { Link } from '@/i18n/navigation';
import { CarCard } from '@/components/car-card';
import { ArrowLeft } from 'lucide-react';

export type RelatedCarCard = {
  id: string;
  title: string;
  year: number;
  mileage: number;
  zeroKm?: boolean;
  cashPrice: number;
  currency: string;
  monthlyInstallment: number | null;
  cover: string | null;
  status?: string;
  href?: string;
  branch?: {
    name?: string;
    address?: string | null;
    phone?: string | null;
  } | null;
  showroomService?: string | null;
};

export function RelatedCars({
  cars,
  isEn,
}: {
  cars: RelatedCarCard[];
  isEn: boolean;
}) {
  if (!cars.length) return null;

  return (
    <section className="mt-14 border-t border-accent/15 pt-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent/80">
            {isEn ? 'Continue browsing' : 'تابع التصفح'}
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-foreground md:text-3xl">
            {isEn ? 'See also' : 'شاهد أيضاً'}
          </h2>
        </div>
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
        >
          {isEn ? 'All cars' : 'كل السيارات'}
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} href={car.href} />
        ))}
      </div>
    </section>
  );
}
