'use client';

import { useEffect, useState } from 'react';
import { getInspectionProviders, type InspectionProvider } from '@/lib/api';

export type InspectionFormSlice = {
  inspectionPriceByProvider: Record<string, string>;
};

type Props = {
  form: InspectionFormSlice;
  onChange: (patch: Partial<InspectionFormSlice>) => void;
};

/** فحص أوتوسكور والشريف — متاح لجميع السيارات */
export function InspectionFields({ form, onChange }: Props) {
  const [providers, setProviders] = useState<InspectionProvider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInspectionProviders()
      .then(setProviders)
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="sm:col-span-2 rounded-xl border border-sky-200 bg-sky-50/40 p-4">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-slate-800">فحص السيارة</h3>
        <p className="text-xs text-slate-500">
          أوتوسكور والشريف — يظهران لجميع السيارات (حرة ومجمركة). السعر يُحدَّد لكل سيارة على حدة.
        </p>
      </div>

      {loading && <p className="text-xs text-slate-400">جاري تحميل مزوّدي الفحص…</p>}
      {!loading && !providers.length && (
        <p className="text-xs text-red-500">لا يوجد مزوّدو فحص. شغّل ترحيل قاعدة البيانات.</p>
      )}

      <div className="grid gap-3">
        {providers.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.logoUrl}
              alt={p.nameAr}
              className="h-10 w-28 rounded-md border border-slate-100 bg-slate-50 object-contain"
            />
            <div className="min-w-[140px] flex-1">
              <p className="text-sm font-bold text-slate-800">{p.nameAr}</p>
              {p.description && (
                <p className="mt-0.5 text-[11px] text-slate-500">{p.description}</p>
              )}
            </div>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-500">السعر (JOD)</span>
              <input
                type="number"
                min={0}
                step="1"
                className="w-36 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="0"
                value={form.inspectionPriceByProvider[p.id] ?? ''}
                onChange={(e) =>
                  onChange({
                    inspectionPriceByProvider: {
                      ...form.inspectionPriceByProvider,
                      [p.id]: e.target.value,
                    },
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export function inspectionPricesPayload(
  priceByProvider: Record<string, string>,
): Array<{ providerId: string; price: number }> {
  return Object.entries(priceByProvider)
    .map(([providerId, raw]) => ({ providerId, price: Number(raw) || 0 }))
    .filter((p) => p.price > 0);
}
