export type PlateDiscountType = 'percent' | 'fixed';

export type PremiumPlateRecord = {
  id: string;
  number: string;
  code: string;
  digits: string;
  price: number;
  currency: 'JOD';
  /** percent = نسبة من سعر الرقم · fixed = مبلغ ثابت بالدينار */
  discountType: PlateDiscountType;
  discountValue: number;
  isActive: boolean;
  isSold: boolean;
  sortOrder: number;
  noteAr?: string;
  noteEn?: string;
};

function splitNumber(number: string): { code: string; digits: string } {
  const [code, digits] = number.includes('-') ? number.split('-') : [number, ''];
  return { code: code || number, digits: digits || '' };
}

/** لا بذرة تجريبية — الأرقام تُضاف يدوياً من لوحة الإدارة فقط */
const SEED: Array<{
  id: string;
  number: string;
  price: number;
  discountType?: PlateDiscountType;
  discountValue?: number;
  noteAr?: string;
  noteEn?: string;
}> = [];

export function defaultPremiumPlates(): PremiumPlateRecord[] {
  return SEED.map((p, i) => {
    const { code, digits } = splitNumber(p.number);
    return {
      id: p.id,
      number: p.number,
      code,
      digits,
      price: p.price,
      currency: 'JOD' as const,
      discountType: p.discountType ?? 'percent',
      discountValue: p.discountValue ?? 8,
      isActive: true,
      isSold: false,
      sortOrder: i,
      noteAr: p.noteAr,
      noteEn: p.noteEn,
    };
  });
}

/** خصم الباقة من سعر الرقم (نسبة أو مبلغ ثابت) */
export function computePlateDiscount(plate: {
  price: number;
  discountType: PlateDiscountType;
  discountValue: number;
}): number {
  const value = Math.max(0, Number(plate.discountValue) || 0);
  if (plate.discountType === 'fixed') {
    return Math.min(Math.round(value), Math.round(plate.price));
  }
  return Math.min(
    Math.round((Number(plate.price) || 0) * (value / 100)),
    Math.round(plate.price),
  );
}

export function computeBundlePrice(carPrice: number, plate: {
  price: number;
  discountType: PlateDiscountType;
  discountValue: number;
}): number {
  const discount = computePlateDiscount(plate);
  return Math.max(0, Math.round(carPrice) + Math.round(plate.price) - discount);
}
