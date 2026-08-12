'use client';

import { useEffect, useState } from 'react';
import { getWarrantyCompanies, type WarrantyCompany } from '@/lib/api';

export type WarrantyFormSlice = {
  customsStatus: 'free' | 'cleared';
  warrantyPriceByCompany: Record<string, string>;
};

type Props = {
  form: WarrantyFormSlice;
  onChange: (patch: Partial<WarrantyFormSlice>) => void;
};

/** كفالة السيارات المرخصة — للسيارات الحرة فقط */
export function WarrantyFields({ form, onChange }: Props) {
  const [companies, setCompanies] = useState<WarrantyCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const isFree = form.customsStatus === 'free';

  useEffect(() => {
    getWarrantyCompanies()
      .then(setCompanies)
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  if (!isFree) return null;

  return (
    <div className="sm:col-span-2 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-slate-800">كفالة السيارات (حرة)</h3>
        <p className="text-xs text-slate-500">
          شركات الكفالة المرخصة مثل أوتو هب — تظهر للزائر على السيارات الحرة فقط
        </p>
      </div>

      {loading && <p className="text-xs text-slate-400">جاري تحميل الشركات…</p>}
      {!loading && !companies.length && (
        <p className="text-xs text-red-500">
          لا توجد شركات كفالة. أضفها من صفحة «الشركاء المعتمدون».
        </p>
      )}

      <div className="grid gap-3">
        {companies.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.logoUrl}
              alt={c.nameAr}
              className="h-10 w-28 rounded-md border border-slate-100 bg-slate-50 object-contain"
            />
            <div className="min-w-[140px] flex-1">
              <p className="text-sm font-bold text-slate-800">{c.nameAr}</p>
              {(c.details || c.description) && (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {c.details || c.description}
                </p>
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
                value={form.warrantyPriceByCompany[c.id] ?? ''}
                onChange={(e) =>
                  onChange({
                    warrantyPriceByCompany: {
                      ...form.warrantyPriceByCompany,
                      [c.id]: e.target.value,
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

export function warrantyPricesPayload(
  customsStatus: 'free' | 'cleared',
  priceByCompany: Record<string, string>,
): Array<{ companyId: string; price: number }> {
  if (customsStatus !== 'free') return [];
  return Object.entries(priceByCompany)
    .map(([companyId, raw]) => ({ companyId, price: Number(raw) || 0 }))
    .filter((p) => p.price > 0);
}
