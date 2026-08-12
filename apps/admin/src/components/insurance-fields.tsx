'use client';

import { useEffect, useState } from 'react';
import { getInsuranceCompanies, type InsuranceCompany } from '@/lib/api';

export type InsurancePricePair = { thirdParty: string; comprehensive: string };

export type InsuranceFormSlice = {
  customsStatus: 'free' | 'cleared';
  /** companyId → أسعار ضد الغير + شامل */
  insurancePriceByCompany: Record<string, InsurancePricePair>;
};

type Props = {
  form: InsuranceFormSlice;
  onChange: (patch: Partial<InsuranceFormSlice>) => void;
};

export function InsuranceFields({ form, onChange }: Props) {
  const [companies, setCompanies] = useState<InsuranceCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInsuranceCompanies()
      .then(setCompanies)
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  const isFree = form.customsStatus === 'free';

  function setPrice(companyId: string, key: keyof InsurancePricePair, value: string) {
    const prev = form.insurancePriceByCompany[companyId] ?? {
      thirdParty: '',
      comprehensive: '',
    };
    onChange({
      insurancePriceByCompany: {
        ...form.insurancePriceByCompany,
        [companyId]: { ...prev, [key]: value },
      },
    });
  }

  return (
    <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-slate-800">التصنيف الجمركي والتأمين الإسلامي</h3>
        <p className="text-xs text-slate-500">
          تظهر الشركات للزائر فقط إذا كانت السيارة حرة — حدّد سعر ضد الغير والشامل لكل شركة
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
          <input
            type="radio"
            name="customsStatus"
            checked={form.customsStatus === 'free'}
            onChange={() => onChange({ customsStatus: 'free' })}
          />
          حرة
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
          <input
            type="radio"
            name="customsStatus"
            checked={form.customsStatus === 'cleared'}
            onChange={() => onChange({ customsStatus: 'cleared' })}
          />
          مجمركة
        </label>
      </div>

      {!isFree && (
        <p className="rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-xs text-slate-500">
          السيارة مجمركة — لن تظهر شركات التأمين على صفحة السيارة في الموقع.
        </p>
      )}

      {isFree && (
        <div className="space-y-3">
          {loading && <p className="text-xs text-slate-400">جاري تحميل الشركات…</p>}
          {!loading && !companies.length && (
            <p className="text-xs text-red-500">
              لا توجد شركات. أضفها من صفحة «الشركاء المعتمدون».
            </p>
          )}
          <div className="grid gap-3">
            {companies.map((c) => {
              const prices = form.insurancePriceByCompany[c.id] ?? {
                thirdParty: '',
                comprehensive: '',
              };
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.logoUrl}
                      alt={c.nameAr}
                      className="h-10 w-28 rounded-md border border-slate-100 bg-slate-50 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-800">{c.nameAr}</p>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="mb-1 block text-xs font-medium text-slate-500">
                        ضد الغير (JOD)
                      </span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        value={prices.thirdParty}
                        onChange={(e) => setPrice(c.id, 'thirdParty', e.target.value)}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1 block text-xs font-medium text-slate-500">
                        شامل (JOD)
                      </span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        value={prices.comprehensive}
                        onChange={(e) => setPrice(c.id, 'comprehensive', e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function insurancePricesPayload(
  customsStatus: 'free' | 'cleared',
  priceByCompany: Record<string, InsurancePricePair>,
): Array<{
  companyId: string;
  thirdPartyPrice: number;
  comprehensivePrice: number;
  price: number;
}> {
  if (customsStatus !== 'free') return [];
  return Object.entries(priceByCompany)
    .map(([companyId, pair]) => {
      const thirdPartyPrice = Number(pair.thirdParty) || 0;
      const comprehensivePrice = Number(pair.comprehensive) || 0;
      return {
        companyId,
        thirdPartyPrice,
        comprehensivePrice,
        price: thirdPartyPrice,
      };
    })
    .filter((p) => p.thirdPartyPrice > 0 || p.comprehensivePrice > 0);
}
