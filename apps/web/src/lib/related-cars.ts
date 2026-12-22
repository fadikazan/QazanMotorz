import type { RelatedCarCard } from '@/components/related-cars';

type RelatableCar = {
  id: string;
  title: string;
  year: number;
  mileage: number;
  zeroKm?: boolean;
  cashPrice: number;
  currency: string;
  monthlyInstallment: number | null;
  cover: string | null;
  status?: string;
  make?: string;
  bodyType?: string;
  href?: string;
  branch?: {
    name?: string;
    address?: string | null;
    phone?: string | null;
  } | null;
  showroomService?: string | null;
};

/** اختيار سيارات مشابهة: نفس الماركة أولاً، ثم قرب السعر */
export function pickRelatedCars(
  current: { id: string; cashPrice: number; make?: string; bodyType?: string },
  pool: RelatableCar[],
  limit = 4,
): RelatedCarCard[] {
  const price = current.cashPrice || 0;
  const make = (current.make ?? '').trim().toLowerCase();
  const body = (current.bodyType ?? '').trim().toLowerCase();

  const scored = pool
    .filter((c) => c.id !== current.id && c.status !== 'sold')
    .map((c) => {
      let score = 0;
      const cMake = (c.make ?? '').trim().toLowerCase();
      const cBody = (c.bodyType ?? '').trim().toLowerCase();
      if (make && cMake && cMake === make) score += 50;
      if (body && cBody && cBody === body) score += 20;
      if (price > 0 && c.cashPrice > 0) {
        const diff = Math.abs(c.cashPrice - price) / price;
        score += Math.max(0, 30 - Math.round(diff * 60));
      }
      return { car: c, score };
    })
    .sort((a, b) => b.score - a.score || a.car.cashPrice - b.car.cashPrice)
    .slice(0, limit);

  return scored.map(({ car }) => ({
    id: car.id,
    title: car.title,
    year: car.year,
    mileage: car.mileage,
    zeroKm: car.zeroKm,
    cashPrice: car.cashPrice,
    currency: car.currency,
    monthlyInstallment: car.monthlyInstallment,
    cover: car.cover,
    status: car.status,
    href: car.href,
    branch: car.branch ?? null,
    showroomService: car.showroomService ?? null,
  }));
}
