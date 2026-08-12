import type { TempCarAd } from '@/lib/temp-car-ads';
import type { InventoryCarView } from '@/components/inventory-car-detail';

/** تحويل إعلان تجريبي قديم إلى نفس شكل عرض السيارات الجديدة */
export function tempAdToCarView(car: TempCarAd, isEn: boolean): InventoryCarView {
  const title = `${car.makeEn} ${car.modelEn} ${car.trimEn} ${car.year}`;
  const gallery = car.gallery?.length ? car.gallery : car.cover ? [car.cover] : [];

  return {
    id: car.id,
    slug: car.slug,
    title,
    internalCode: car.chassis ?? car.slug,
    year: car.year,
    mileage: car.mileage ?? 0,
    cashPrice: car.cashPrice,
    currency: car.currency,
    monthlyInstallment: car.monthlyFrom,
    downPayment: null,
    financingMonths: null,
    fuelType: 'electric',
    transmission: 'auto',
    bodyType: car.bodyEn?.toLowerCase().includes('suv') ? 'suv' : 'sedan',
    engine: null,
    wheelSize: null,
    colorExterior: isEn ? car.colorEn ?? null : car.colorAr ?? null,
    colorInterior: null,
    warranty: null,
    status: car.sold ? 'sold' : 'available',
    vin: car.chassis ?? null,
    plateNumber: null,
    make: car.makeEn,
    model: car.modelEn,
    trim: car.trimEn,
    cover: car.cover,
    gallery,
    badge: isEn ? car.badgeEn : car.badge,
    headline: isEn ? car.headlineEn : car.headline,
    summary: isEn ? car.summaryEn : car.summary,
    highlights: isEn ? car.highlightsEn : car.highlights,
    specTable: car.specs.map((s) => ({
      label: isEn ? s.labelEn : s.label,
      value: isEn ? s.valueEn : s.value,
    })),
    video: car.video,
    vr360: car.vr360,
    video360: car.video360,
    spin360: car.spin360,
    notes: car.notForJordanMarket
      ? [isEn ? 'Not intended for the Jordan market.' : 'غير مخصصة للسوق الأردني.']
      : [],
  };
}
