import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getCar } from '@/lib/api';
import { formatNumber, formatPrice } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const car = await getCar(id);
    return { title: `${car.title as string} — Qazan Motors` };
  } catch {
    return { title: 'Car — Qazan Motors' };
  }
}

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations('car');

  let car: Record<string, unknown>;
  try {
    car = await getCar(id);
  } catch {
    notFound();
  }

  const images = (car.images as Array<{ url: string; isCover: boolean }>) ?? [];
  const cover = images.find((i) => i.isCover)?.url ?? images[0]?.url;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
          {cover && (
            <Image src={cover} alt={car.title as string} fill className="object-cover" priority />
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold">{car.title as string}</h1>
          <p className="mt-2 text-2xl font-bold text-primary">
            {formatPrice(car.cashPrice as number, car.currency as string)}
          </p>
          {(car.monthlyInstallment as number) > 0 && (
            <p className="mt-1 text-accent">
              {formatPrice(car.monthlyInstallment as number, car.currency as string)} / شهر
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/financing/apply?carId=${car.id}&carValue=${car.cashPrice}`}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
            >
              {t('installment')}
            </Link>
            <Link
              href={`/booking?carId=${car.id}`}
              className="rounded-lg border border-primary px-5 py-2.5 text-sm font-medium text-primary"
            >
              {t('book')}
            </Link>
          </div>
          <div className="mt-8">
            <h2 className="mb-4 text-lg font-semibold">{t('specs')}</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-slate-500">{t('year')}</dt><dd className="font-medium">{car.year as number}</dd></div>
              <div><dt className="text-slate-500">{t('mileage')}</dt><dd className="font-medium">{formatNumber(car.mileage as number)} km</dd></div>
              <div><dt className="text-slate-500">{t('fuel')}</dt><dd className="font-medium">{car.fuelType as string}</dd></div>
              <div><dt className="text-slate-500">{t('transmission')}</dt><dd className="font-medium">{car.transmission as string}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
