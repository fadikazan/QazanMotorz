import { Link } from '@/i18n/navigation';
import { getWholesaleCatalog } from '@/lib/api';
import { getTranslations } from 'next-intl/server';

export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const isEn = (await params).locale === 'en';
  const nav = await getTranslations('nav');
  let catalog: Array<Record<string, unknown>> = [];
  try {
    catalog = await getWholesaleCatalog();
  } catch {
    catalog = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{nav('wholesaleCatalog')}</h1>
          <p className="mt-2 text-primary/70">
            {isEn ? 'Special prices for approved dealers' : 'أسعار خاصة للتجار المعتمدين'}
          </p>
        </div>
        <Link href="/wholesale/portal" className="rounded-lg border-2 border-ink bg-surface-soft px-5 py-2.5 text-sm font-medium text-ink">
          {nav('wholesalePortal')} {isEn ? '→' : '←'}
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((car) => {
          const price = Number((car as { wholesalePrice?: number }).wholesalePrice ?? Number(car.cashPrice) * 0.92);
          return (
            <div key={car.id as string} className="rounded-xl border bg-surface-soft p-4 shadow-sm">
              <p className="font-semibold">{(car.make as { name: string }).name} {(car.model as { name: string }).name}</p>
              <p className="text-lg font-bold text-primary">{price.toLocaleString('en-US')} {car.currency as string}</p>
              <p className="text-xs text-primary/55">{isEn ? 'Wholesale price' : 'سعر الجملة'}</p>
            </div>
          );
        })}
      </div>
      {!catalog.length && (
        <p className="text-primary/55">
          {isEn ? 'No wholesale cars available right now.' : 'لا توجد سيارات متاحة للجملة حالياً'}
        </p>
      )}
    </div>
  );
}
