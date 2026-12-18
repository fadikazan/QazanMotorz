import { getCars } from '@/lib/api';
import { activeTempCarAds } from '@/lib/temp-car-ads';

export type InventoryFacets = {
  /** ماركات لديها سيارات متاحة فعلياً */
  makes: string[];
  /** سنوات لكل ماركة */
  yearsByMake: Record<string, number[]>;
  /** كل السنوات المتوفرة في المخزون */
  allYears: number[];
  /** موديلات لكل ماركة (من المخزون الحي) */
  modelsByMake: Record<string, string[]>;
};

function addYear(map: Record<string, Set<number>>, make: string, year: number) {
  const key = make.trim();
  if (!key || !Number.isFinite(year) || year < 1990) return;
  if (!map[key]) map[key] = new Set();
  map[key]!.add(year);
}

/** اجمع الماركات والسنوات من المخزون الحي + الإعلانات المؤقتة (غير المباعة) */
export async function loadInventoryFacets(): Promise<InventoryFacets> {
  const yearsByMakeSets: Record<string, Set<number>> = {};
  const modelsByMakeSets: Record<string, Set<string>> = {};

  try {
    const res = await getCars({ limit: '100', status: 'all' });
    for (const car of res.data) {
      if (car.status === 'sold') continue;
      addYear(yearsByMakeSets, car.make, car.year);
      if (car.model) (modelsByMakeSets[car.make] ??= new Set()).add(car.model);
    }
  } catch {
    /* تجاهل فشل الـ API — نكمل من الإعلانات المؤقتة */
  }

  for (const car of activeTempCarAds()) {
    if (car.sold) continue;
    addYear(yearsByMakeSets, car.makeEn, car.year);
  }

  const makes = Object.keys(yearsByMakeSets).sort((a, b) => a.localeCompare(b));
  const yearsByMake: Record<string, number[]> = {};
  const allYearSet = new Set<number>();

  for (const make of makes) {
    const years = [...(yearsByMakeSets[make] ?? [])].sort((a, b) => b - a);
    yearsByMake[make] = years;
    for (const y of years) allYearSet.add(y);
  }

  return {
    makes,
    yearsByMake,
    allYears: [...allYearSet].sort((a, b) => b - a),
    modelsByMake: Object.fromEntries(
      Object.entries(modelsByMakeSets).map(([make, set]) => [make, [...set].sort()]),
    ),
  };
}

export function yearsForMake(facets: InventoryFacets, make: string): number[] {
  if (!make) return facets.allYears;
  if (facets.yearsByMake[make]) return facets.yearsByMake[make]!;
  const key = Object.keys(facets.yearsByMake).find(
    (m) => m.toLowerCase() === make.toLowerCase(),
  );
  return key ? facets.yearsByMake[key]! : [];
}
