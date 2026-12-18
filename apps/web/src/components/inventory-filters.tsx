'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { SlidersHorizontal, X } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { loadInventoryFacets, type InventoryFacets } from '@/lib/inventory-facets';
import { INSURANCE_LABELS, ORIGIN_LABELS } from '@/lib/car-extras';

type ChoiceKey = 'licensed' | 'customs' | 'insurance' | 'payment';
type Choice = { key: ChoiceKey; label: [string, string]; options: Array<[string, string, string]> };

const CHOICES: Choice[] = [
  {
    key: 'licensed',
    label: ['الترخيص', 'License'],
    options: [
      ['yes', 'مرخّصة', 'Licensed'],
      ['no', 'غير مرخّصة', 'Not licensed'],
    ],
  },
  {
    key: 'customs',
    label: ['الجمرك', 'Customs'],
    options: [
      ['cleared', 'مجمركة', 'Cleared'],
      ['free', 'حرة', 'Free zone'],
    ],
  },
  {
    key: 'insurance',
    label: ['التأمين', 'Insurance'],
    options: Object.entries(INSURANCE_LABELS).map(([k, l]) => [k, l.ar, l.en]),
  },
  {
    key: 'payment',
    label: ['طريقة الدفع', 'Payment'],
    options: [['finance', 'تمويل بنكي متاح', 'Bank financing available']],
  },
];

/** مفاتيح الفلتر في الرابط — تقرأها InventoryGrid */
export const FILTER_KEYS = [
  'model',
  'yearMin',
  'yearMax',
  'priceMin',
  'priceMax',
  'kmMin',
  'kmMax',
  'fuel',
  'body',
  'origin',
  'licensed',
  'customs',
  'insurance',
  'payment',
] as const;
type FilterKey = (typeof FILTER_KEYS)[number];
type FilterState = Record<FilterKey, string>;

const FUELS = [
  ['petrol', 'بنزين', 'Petrol'],
  ['diesel', 'ديزل', 'Diesel'],
  ['hybrid', 'هايبرد', 'Hybrid'],
  ['electric', 'كهرباء', 'Electric'],
] as const;

const BODIES = [
  ['sedan', 'سيدان', 'Sedan'],
  ['suv', 'SUV', 'SUV'],
  ['pickup', 'بيك أب', 'Pickup'],
  ['hatchback', 'هاتشباك', 'Hatchback'],
  ['coupe', 'كوبيه', 'Coupe'],
  ['van', 'فان', 'Van'],
] as const;

function readState(params: URLSearchParams): FilterState {
  return Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? ''])) as FilterState;
}

export function InventoryFilters() {
  const isEn = useLocale() === 'en';
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [facets, setFacets] = useState<InventoryFacets | null>(null);
  const [state, setState] = useState<FilterState>(() => readState(params));
  const activeCount = FILTER_KEYS.filter((k) => params.get(k)).length;
  const [open, setOpen] = useState(activeCount > 0);

  useEffect(() => setState(readState(params)), [params]);
  useEffect(() => {
    loadInventoryFacets().then(setFacets).catch(() => setFacets(null));
  }, []);

  const make = params.get('make') ?? '';
  const models = useMemo(() => {
    if (!facets) return [];
    if (make) {
      const key = Object.keys(facets.modelsByMake).find((m) => m.toLowerCase() === make.toLowerCase());
      return key ? facets.modelsByMake[key]! : [];
    }
    return [...new Set(Object.values(facets.modelsByMake).flat())].sort();
  }, [facets, make]);
  const years = facets?.allYears ?? [];

  function apply(next: FilterState) {
    const q = new URLSearchParams(params.toString());
    for (const k of FILTER_KEYS) {
      if (next[k]) q.set(k, next[k]);
      else q.delete(k);
    }
    const s = q.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  const set = (patch: Partial<FilterState>) => setState((s) => ({ ...s, ...patch }));
  const field =
    'w-full rounded-xl border border-accent/25 bg-[#07121a] px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';
  const num = (v: string) => v.replace(/[^\d]/g, '');
  const label = (ar: string, en: string) => (
    <span className="mb-1 block text-xs font-semibold text-foreground/65">{isEn ? en : ar}</span>
  );

  return (
    <div className="glass-shade mb-8 rounded-2xl border border-accent/20">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-foreground"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          {isEn ? 'More filters' : 'فلترة متقدمة'}
          {activeCount > 0 && (
            <span className="rounded-full bg-attention px-2 py-0.5 text-[11px] text-white">{activeCount}</span>
          )}
        </span>
        <span className="text-xs text-foreground/50">{open ? (isEn ? 'Hide' : 'إخفاء') : isEn ? 'Show' : 'إظهار'}</span>
      </button>

      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply(state);
          }}
          className="grid gap-3 border-t border-accent/15 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <label>
            {label('الموديل', 'Model')}
            <select className={field} value={state.model} onChange={(e) => set({ model: e.target.value })}>
              <option value="">{isEn ? 'All' : 'الكل'}</option>
              {models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label>
              {label('السنة من', 'Year from')}
              <select className={field} value={state.yearMin} onChange={(e) => set({ yearMin: e.target.value })}>
                <option value="">—</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {label('إلى', 'To')}
              <select className={field} value={state.yearMax} onChange={(e) => set({ yearMax: e.target.value })}>
                <option value="">—</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label>
              {label('السعر من (د.ا)', 'Price from (JOD)')}
              <input inputMode="numeric" className={field} value={state.priceMin} onChange={(e) => set({ priceMin: num(e.target.value) })} />
            </label>
            <label>
              {label('إلى', 'To')}
              <input inputMode="numeric" className={field} value={state.priceMax} onChange={(e) => set({ priceMax: num(e.target.value) })} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label>
              {label('الممشى من (كم)', 'Mileage from (km)')}
              <input inputMode="numeric" className={field} value={state.kmMin} onChange={(e) => set({ kmMin: num(e.target.value) })} />
            </label>
            <label>
              {label('إلى', 'To')}
              <input inputMode="numeric" className={field} value={state.kmMax} onChange={(e) => set({ kmMax: num(e.target.value) })} />
            </label>
          </div>
          <label>
            {label('الوقود', 'Fuel')}
            <select className={field} value={state.fuel} onChange={(e) => set({ fuel: e.target.value })}>
              <option value="">{isEn ? 'All' : 'الكل'}</option>
              {FUELS.map(([v, ar, en]) => (
                <option key={v} value={v}>
                  {isEn ? en : ar}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label('نوع الهيكل', 'Body type')}
            <select className={field} value={state.body} onChange={(e) => set({ body: e.target.value })}>
              <option value="">{isEn ? 'All' : 'الكل'}</option>
              {BODIES.map(([v, ar, en]) => (
                <option key={v} value={v}>
                  {isEn ? en : ar}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label('المنشأ', 'Origin')}
            <select className={field} value={state.origin} onChange={(e) => set({ origin: e.target.value })}>
              <option value="">{isEn ? 'All' : 'الكل'}</option>
              {Object.entries(ORIGIN_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {isEn ? l.en : l.ar}
                </option>
              ))}
            </select>
          </label>
          {CHOICES.map((c) => (
            <label key={c.key}>
              {label(c.label[0], c.label[1])}
              <select className={field} value={state[c.key]} onChange={(e) => set({ [c.key]: e.target.value })}>
                <option value="">{c.key === 'payment' ? (isEn ? 'Cash or financing' : 'كاش أو تمويل') : isEn ? 'All' : 'الكل'}</option>
                {c.options.map(([v, ar, en]) => (
                  <option key={v} value={v}>
                    {isEn ? en : ar}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <div className="flex items-end gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black"
            >
              {isEn ? 'Apply' : 'تطبيق'}
            </button>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => apply(readState(new URLSearchParams()))}
                className="inline-flex items-center gap-1 rounded-xl border border-foreground/25 px-4 py-2.5 text-sm text-foreground/80"
              >
                <X className="h-4 w-4" />
                {isEn ? 'Clear' : 'مسح'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
