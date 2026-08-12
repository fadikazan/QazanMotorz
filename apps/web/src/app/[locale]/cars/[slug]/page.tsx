import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { InventoryCarDetail } from '@/components/inventory-car-detail';
import { activeTempCarAds, getTempCarAd } from '@/lib/temp-car-ads';
import { tempAdToCarView } from '@/lib/unified-car';
import { pickRelatedCars } from '@/lib/related-cars';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return activeTempCarAds().map((car) => ({ slug: car.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const car = getTempCarAd(slug);
  if (!car) return { title: 'Car — Qazan Motors' };
  return {
    title: `${car.makeEn} ${car.modelEn} ${car.trimEn} ${car.year} — Qazan Motors`,
  };
}

export default async function CarAdPage({ params }: Props) {
  const { slug } = await params;
  const car = getTempCarAd(slug);
  if (!car) notFound();

  const locale = await getLocale();
  const isEn = locale === 'en';
  const allCars = activeTempCarAds();
  const view = tempAdToCarView(car, isEn);

  const relatedCars = pickRelatedCars(
    {
      id: view.id,
      cashPrice: view.cashPrice,
      make: view.make,
      bodyType: view.bodyType,
    },
    allCars.map((c) => {
      const v = tempAdToCarView(c, isEn);
      return {
        id: v.id,
        title: v.title,
        year: v.year,
        mileage: v.mileage,
        cashPrice: v.cashPrice,
        currency: v.currency,
        monthlyInstallment: v.monthlyInstallment,
        cover: v.cover || null,
        status: v.status,
        make: v.make,
        bodyType: v.bodyType,
        href: `/cars/${c.slug}`,
      };
    }),
    4,
  );

  return (
    <div className="bg-transparent pb-16">
      <InventoryCarDetail car={view} isEn={isEn} relatedCars={relatedCars} />
    </div>
  );
}
