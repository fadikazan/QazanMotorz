import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { InventoryGrid } from '@/components/inventory-grid';
import { HeroSearch } from '@/components/hero-search';
import { InventoryFilters } from '@/components/inventory-filters';
import { Link } from '@/i18n/navigation';

export const metadata = { title: 'مخزون السيارات — Qazan Motors' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function InventoryPage() {
  const t = await getTranslations('inventory');
  const nav = await getTranslations('nav');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>
      <Suspense fallback={<div className="mb-8 h-28 animate-pulse rounded-2xl bg-muted" />}>
        <HeroSearch
          carsOnly
          className="glass-shade glass-no-dots mb-8 w-full overflow-hidden rounded-2xl"
        />
      </Suspense>
      <Suspense fallback={null}>
        <InventoryFilters />
      </Suspense>
      <Suspense fallback={<div className="py-20 text-center text-primary/45">...</div>}>
        <InventoryGrid />
      </Suspense>
      <Link
        href="/find-car"
        className="glass-shade mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-attention/40 p-5 transition hover:border-attention"
      >
        <span>
          <span className="block text-lg font-bold text-foreground">{t('findCarTitle')}</span>
          <span className="mt-1 block text-sm text-foreground/65">{t('findCarDesc')}</span>
        </span>
        <span className="rounded-xl bg-attention px-4 py-2 text-sm font-bold text-white">
          {nav('findCar')}
        </span>
      </Link>
      <div className="mt-10 text-center">
        <Link href="/sold" className="text-sm font-semibold text-foreground/70 hover:text-accent">
          {nav('sold')}
        </Link>
      </div>
    </div>
  );
}
