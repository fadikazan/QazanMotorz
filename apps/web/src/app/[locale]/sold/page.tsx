import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { InventoryGrid } from '@/components/inventory-grid';
import { Link } from '@/i18n/navigation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { title: `${locale === 'en' ? 'Sold cars' : 'السيارات المباعة'} — Qazan Motors` };
}

export default async function SoldCarsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isEn = locale === 'en';
  const nav = await getTranslations('nav');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{nav('sold')}</h1>
          <p className="mt-2 text-sm text-foreground/60">
            {isEn ? 'Cars we recently sold to our customers.' : 'سيارات بعناها مؤخراً لعملائنا.'}
          </p>
        </div>
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
        >
          {isEn ? 'Browse available cars' : 'تصفح السيارات المتاحة'}
          <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
        </Link>
      </div>
      <Suspense fallback={<div className="py-20 text-center text-primary/45">...</div>}>
        <InventoryGrid sold />
      </Suspense>
    </div>
  );
}
