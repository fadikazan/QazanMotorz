/** أرقام لوحات مميزة — المصدر الأساسي هو الـ API */

export type PlateListing = {
  id: string;
  /** العرض: 12-2122 */
  number: string;
  /** رمز الترميز / الفئة (الجزء قبل الشرطة) — من 1 إلى 88 */
  code: string;
  /** الرقم (الخانات بعد الشرطة) */
  digits: string;
  price: number;
  currency: 'JOD';
  listedAt: string; // ISO date
  sold?: boolean;
  noteAr?: string;
  noteEn?: string;
  /** خصم الباقة مع السيارة */
  discountType?: 'percent' | 'fixed';
  discountValue?: number;
};

export type PlateDigitLength = 2 | 3 | 4 | 5;

export type PlateSort = 'newest' | 'oldest' | 'price-high' | 'price-low';

export type PlateFilters = {
  /** ترميز من 1 إلى 88 — فارغ = الكل */
  code?: string;
  /** بحث في رقم اللوحة */
  query?: string;
  /** عدد خانات الرقم */
  digitLength?: PlateDigitLength | '';
  priceFrom?: number | '';
  priceTo?: number | '';
};

/** ترميز اللوحات الأردنية: 1 ثم 10–88 (بدون 2–9) */
export const PLATE_CODES = [
  '1',
  ...Array.from({ length: 79 }, (_, i) => String(i + 10)),
];

export const DIGIT_LENGTH_OPTIONS: PlateDigitLength[] = [2, 3, 4, 5];

/** لا أرقام تجريبية — تُجلب من الـ API عند توفرها */
export const samplePlates: PlateListing[] = [];

export function digitLengthLabel(n: PlateDigitLength, isEn: boolean): string {
  if (isEn) {
    const map: Record<PlateDigitLength, string> = {
      2: '2 digits',
      3: '3 digits',
      4: '4 digits',
      5: '5 digits',
    };
    return map[n];
  }
  const map: Record<PlateDigitLength, string> = {
    2: 'ثنائي',
    3: 'ثلاثي',
    4: 'رباعي',
    5: 'خماسي',
  };
  return map[n];
}

export function filterPlates(plates: PlateListing[], filters: PlateFilters): PlateListing[] {
  const qRaw = (filters.query || '').trim().toLowerCase().replace(/\s+/g, '');
  const q = qRaw.replace(/-/g, '');
  const code = (filters.code || '').trim();
  const digitLength = filters.digitLength;
  const from = filters.priceFrom === '' || filters.priceFrom == null ? null : Number(filters.priceFrom);
  const to = filters.priceTo === '' || filters.priceTo == null ? null : Number(filters.priceTo);

  return plates.filter((p) => {
    if (code && String(Number(p.code)) !== String(Number(code))) return false;
    if (digitLength && p.digits.length !== digitLength) return false;
    if (from != null && !Number.isNaN(from) && p.price < from) return false;
    if (to != null && !Number.isNaN(to) && p.price > to) return false;
    if (q) {
      const hay = `${p.number}${p.code}${p.digits}`.replace(/-/g, '').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortPlates(plates: PlateListing[], sort: PlateSort): PlateListing[] {
  const list = [...plates];
  switch (sort) {
    case 'oldest':
      list.sort((a, b) => a.listedAt.localeCompare(b.listedAt));
      break;
    case 'price-high':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'price-low':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'newest':
    default:
      list.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
      break;
  }
  // المباعة دائماً في آخر القائمة
  return list.sort((a, b) => Number(Boolean(a.sold)) - Number(Boolean(b.sold)));
}

export function featuredPlates(limit = 8): PlateListing[] {
  return sortPlates(
    samplePlates.filter((p) => !p.sold),
    'newest',
  ).slice(0, limit);
}

export function getPlateById(id: string): PlateListing | undefined {
  return samplePlates.find((p) => p.id === id);
}

/** تحويل كتالوج الموقع لخيارات الباقة (احتياطي إذا فشل الـ API) */
export function samplePlatesAsBundleOffers(carPrice = 0) {
  return samplePlates
    .filter((p) => !p.sold)
    .map((p, i) => {
      const discountType = p.discountType ?? 'percent';
      const discountValue = p.discountValue ?? 8;
      const discountAmount =
        discountType === 'fixed'
          ? Math.min(Math.round(discountValue), p.price)
          : Math.min(Math.round(p.price * (discountValue / 100)), p.price);
      return {
        id: p.id,
        number: p.number,
        code: p.code,
        digits: p.digits,
        price: p.price,
        currency: p.currency,
        discountType,
        discountValue,
        discountAmount,
        bundlePrice: Math.max(0, Math.round(carPrice) + p.price - discountAmount),
        isActive: true,
        isSold: Boolean(p.sold),
        sortOrder: i,
      };
    });
}
