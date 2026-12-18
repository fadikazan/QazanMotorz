'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { Scale, X } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Money } from '@/components/money';
import { getCar } from '@/lib/api';
import { toggleCompare, useCompareIds } from '@/lib/shortlist';
import { formatMileage } from '@/lib/utils';
import { localizeCarTitle } from '@/lib/car-brands';
import {
  INSURANCE_LABELS,
  formatMonthYear,
  originLabel,
  parseCarExtras,
  priceClarity,
} from '@/lib/car-extras';

type Row = { label: [string, string]; value: (c: CompareCar, isEn: boolean) => React.ReactNode };
type CompareCar = {
  id: string;
  title: string;
  cover: string | null;
  cashPrice: number;
  currency: string;
  status: string;
  raw: Record<string, unknown>;
  extras: ReturnType<typeof parseCarExtras>;
};

const L = (map: Record<string, [string, string]>, key: unknown, isEn: boolean) => {
  const hit = map[String(key ?? '')];
  return hit ? hit[isEn ? 1 : 0] : null;
};
const FUEL: Record<string, [string, string]> = {
  electric: ['كهرباء', 'Electric'],
  hybrid: ['هايبرد', 'Hybrid'],
  petrol: ['بنزين', 'Petrol'],
  diesel: ['ديزل', 'Diesel'],
};
const TRANS: Record<string, [string, string]> = {
  auto: ['أوتوماتيك', 'Automatic'],
  manual: ['يدوي', 'Manual'],
  cvt: ['CVT', 'CVT'],
};
const BODY: Record<string, [string, string]> = {
  sedan: ['سيدان', 'Sedan'],
  suv: ['SUV', 'SUV'],
  hatchback: ['هاتشباك', 'Hatchback'],
  coupe: ['كوبيه', 'Coupe'],
  pickup: ['بيك أب', 'Pickup'],
  van: ['فان', 'Van'],
};
const num = (v: number | null, unit: string) => (v ? `${v.toLocaleString('en-US')} ${unit}` : null);

const ROWS: Row[] = [
  {
    label: ['السعر', 'Price'],
    value: (c, isEn) =>
      c.status === 'sold' ? (isEn ? 'Sold' : 'مباع') : c.cashPrice > 0 ? (
        <Money amount={c.cashPrice} baseCurrency={c.currency} />
      ) : isEn ? 'On request' : 'عند الاستفسار',
  },
  { label: ['توضيح السعر', 'Price note'], value: (c, isEn) => priceClarity(c.extras, isEn)?.replace(/^(السعر |Price: )/, '') },
  { label: ['السنة', 'Year'], value: (c) => String(c.raw.year ?? '') },
  { label: ['العداد', 'Mileage'], value: (c, isEn) => formatMileage(Number(c.raw.mileage ?? 0), isEn) },
  { label: ['الوقود', 'Fuel'], value: (c, isEn) => L(FUEL, c.raw.fuelType, isEn) },
  { label: ['القير', 'Transmission'], value: (c, isEn) => L(TRANS, c.raw.transmission, isEn) },
  { label: ['الهيكل', 'Body'], value: (c, isEn) => L(BODY, c.raw.bodyType, isEn) },
  { label: ['المنشأ', 'Origin'], value: (c, isEn) => originLabel(c.extras.origin, isEn) },
  { label: ['المحرك', 'Engine'], value: (c) => (c.raw.engine as string) || null },
  { label: ['سعة المحرك', 'Engine capacity'], value: (c) => num(c.extras.engineCc, 'cc') },
  { label: ['القوة', 'Power'], value: (c, isEn) => num(c.extras.horsepower, isEn ? 'hp' : 'حصان') },
  { label: ['البطارية', 'Battery'], value: (c) => num(c.extras.batteryKwh, 'kWh') },
  { label: ['المدى', 'Range'], value: (c, isEn) => num(c.extras.rangeKm, isEn ? 'km' : 'كم') },
  { label: ['مرخّصة لغاية', 'Licensed until'], value: (c, isEn) => formatMonthYear(c.extras.licensedUntil, isEn) },
  {
    label: ['التأمين', 'Insurance'],
    value: (c, isEn) => {
      const l = c.extras.insuranceType ? INSURANCE_LABELS[c.extras.insuranceType] : null;
      return l ? (isEn ? l.en : l.ar) : null;
    },
  },
  {
    label: ['الجمرك', 'Customs'],
    value: (c, isEn) =>
      c.raw.customsStatus === 'free' ? (isEn ? 'Free zone' : 'حرة') : isEn ? 'Cleared' : 'مجمركة',
  },
  {
    label: ['الملّاك (Carseer)', 'Owners (Carseer)'],
    value: (c) => (c.extras.carseerReportUrl && c.extras.carseerOwners != null ? String(c.extras.carseerOwners) : null),
  },
  {
    label: ['الحوادث (Carseer)', 'Accidents (Carseer)'],
    value: (c) =>
      c.extras.carseerReportUrl && c.extras.carseerAccidents != null ? String(c.extras.carseerAccidents) : null,
  },
];

export default function ComparePage() {
  const isEn = useLocale() === 'en';
  const ids = useCompareIds();
  const [cars, setCars] = useState<Record<string, CompareCar | null>>({});
  const requested = useRef(new Set<string>());

  useEffect(() => {
    for (const id of ids) {
      if (requested.current.has(id)) continue;
      requested.current.add(id);
      getCar(id)
        .then((raw) => {
          const images = (raw.images as Array<{ url: string; isCover?: boolean }>) ?? [];
          setCars((prev) => ({
            ...prev,
            [id]: {
              id,
              title: String(raw.title ?? ''),
              cover: (images.find((i) => i.isCover) ?? images[0])?.url ?? null,
              cashPrice: Number(raw.cashPrice ?? 0),
              currency: String(raw.currency ?? 'JOD'),
              status: String(raw.status ?? ''),
              raw,
              extras: parseCarExtras(raw),
            },
          }));
        })
        .catch(() => setCars((prev) => ({ ...prev, [id]: null })));
    }
  }, [ids]);

  const list = ids.map((id) => cars[id]).filter((c): c is CompareCar => Boolean(c));
  const rows = ROWS.filter((r) => list.some((c) => r.value(c, isEn) != null && r.value(c, isEn) !== ''));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold">
        <Scale className="h-7 w-7 text-accent" />
        {isEn ? 'Compare cars' : 'مقارنة السيارات'}
      </h1>
      <p className="mb-8 text-sm text-foreground/60">
        {isEn ? 'Up to 3 cars side by side.' : 'حتى 3 سيارات جنب بعض.'}
      </p>

      {!ids.length ? (
        <div className="glass-shade rounded-2xl p-10 text-center">
          <p className="text-foreground/70">
            {isEn ? 'No cars selected yet.' : 'ما اخترت سيارات للمقارنة بعد.'}
          </p>
          <Link href="/inventory" className="mt-4 inline-block font-semibold text-accent underline">
            {isEn ? 'Browse cars and tap “Compare”' : 'تصفّح السيارات واضغط «قارن»'}
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table
            className="w-full table-fixed border-separate border-spacing-0 text-sm"
            style={{ minWidth: 96 + list.length * 150 }}
          >
            <thead>
              <tr>
                <th className="w-24 sm:w-40" />
                {list.map((c) => (
                  <th key={c.id} className="p-2 align-top">
                    <div className="glass-shade relative overflow-hidden rounded-2xl">
                      <button
                        type="button"
                        onClick={() => toggleCompare(c.id)}
                        aria-label={isEn ? 'Remove' : 'إزالة'}
                        className="absolute end-2 top-2 z-10 rounded-full bg-black/60 p-1 text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {c.cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.cover} alt={c.title} className="aspect-[4/3] w-full object-cover" />
                      )}
                      <Link
                        href={`/inventory/${c.id}`}
                        className="block p-3 text-start font-bold text-foreground hover:text-accent"
                      >
                        {localizeCarTitle(c.title, isEn)}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label[0]}>
                  <th className="border-b border-accent/10 p-3 text-start font-medium text-foreground/55">
                    {r.label[isEn ? 1 : 0]}
                  </th>
                  {list.map((c) => (
                    <td key={c.id} className="border-b border-accent/10 p-3 font-semibold text-foreground">
                      {r.value(c, isEn) ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
