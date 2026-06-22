import { getTranslations } from 'next-intl/server';
import { getCars } from '@/lib/api';
import { CarCard } from '@/components/car-card';

export const metadata = { title: 'مخزون السيارات — Qazan Motors' };

export default async function InventoryPage() {
  const t = await getTranslations('inventory');
  let cars: Awaited<ReturnType<typeof getCars>>['data'] = [];

  try {
    const res = await getCars({ limit: '24' });
    cars = res.data;
  } catch {
    cars = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">{t('title')}</h1>
      {cars.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-slate-500">{t('noResults')}</p>
      )}
    </div>
  );
}
