import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getCars } from '@/lib/api';
import { CarCard } from '@/components/car-card';

export default async function HomePage() {
  const t = await getTranslations('hero');
  const inv = await getTranslations('inventory');
  let cars: Awaited<ReturnType<typeof getCars>>['data'] = [];

  try {
    const res = await getCars({ limit: '6' });
    cars = res.data;
  } catch {
    cars = [];
  }

  return (
    <>
      <section className="bg-gradient-to-b from-primary/5 to-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-4xl font-bold text-primary md:text-5xl">{t('title')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">{t('subtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/inventory"
              className="rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary/90"
            >
              {t('browse')}
            </Link>
            <Link
              href="/financing"
              className="rounded-lg border border-primary px-6 py-3 font-medium text-primary transition hover:bg-primary/5"
            >
              {t('calculate')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">{inv('title')}</h2>
            <Link href="/inventory" className="text-sm font-medium text-primary hover:underline">
              {t('browse')} →
            </Link>
          </div>
          {cars.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500">{inv('noResults')}</p>
          )}
        </div>
      </section>
    </>
  );
}
