'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { getFinancingQuote, getFinancingPartners } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

type Partner = { id: string; name: string; type: string };

export default function FinancingCalculator() {
  const t = useTranslations('financing');
  const searchParams = useSearchParams();
  const [carValue, setCarValue] = useState(Number(searchParams.get('carValue')) || 15000);
  const [downPayment, setDownPayment] = useState(3000);
  const [months, setMonths] = useState(48);
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [result, setResult] = useState<{ monthlyInstallment: number; totalCost: number; currency: string; source?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getFinancingPartners().then(setPartners).catch(() => {});
  }, []);

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const quote = await getFinancingQuote({
        carValue,
        downPayment,
        months,
        partnerId: partnerId || undefined,
      });
      setResult(quote);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">{t('title')}</h1>
      <form onSubmit={handleCalculate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium">{t('carValue')}</label>
          <input type="number" value={carValue} onChange={(e) => setCarValue(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">{t('downPayment')}</label>
          <input type="number" value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">{t('months')}</label>
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            {[12, 24, 36, 48, 60].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        {partners.length > 0 && (
          <div>
            <label className="mb-1 block text-sm font-medium">جهة التمويل</label>
            <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2">
              <option value="">تقدير داخلي</option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary py-3 font-medium text-white disabled:opacity-50">
          {loading ? '...' : t('calculate')}
        </button>
      </form>
      {result && (
        <div className="mt-6 rounded-xl bg-primary/5 p-6">
          <p className="text-sm text-slate-600">{t('monthlyInstallment')}</p>
          <p className="text-3xl font-bold text-primary">{formatPrice(result.monthlyInstallment, result.currency)}</p>
          <p className="mt-2 text-sm text-slate-500">{t('totalCost')}: {formatPrice(result.totalCost, result.currency)}</p>
        </div>
      )}
    </div>
  );
}
