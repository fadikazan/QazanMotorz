'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { getFinancingQuote, getFinancingPartners } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { FinanceBankLogos } from '@/components/finance-bank-logos';

type Partner = { id: string; name: string; nameAr?: string; type?: string };

export default function FinancingCalculator() {
  const t = useTranslations('financing');
  const searchParams = useSearchParams();
  const [carValue, setCarValue] = useState(Number(searchParams.get('carValue')) || 25000);
  const [downPayment, setDownPayment] = useState(Number(searchParams.get('downPayment')) || 5000);
  const [months, setMonths] = useState(48);
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [result, setResult] = useState<{
    monthlyInstallment: number;
    totalCost: number;
    currency: string;
    source?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const financed = Math.max(0, carValue - downPayment);
  const downPct = carValue > 0 ? Math.round((downPayment / carValue) * 1000) / 10 : 0;

  const downHint = useMemo(() => {
    if (carValue <= 0) return '';
    if (downPct < 10) return '—';
    if (downPct >= 90) return '—';
    return '';
  }, [carValue, downPct]);

  useEffect(() => {
    getFinancingPartners()
      .then((rows) => setPartners(Array.isArray(rows) ? rows : []))
      .catch(() => setPartners([]));
  }, []);

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (carValue <= 0) {
      setError('invalid');
      return;
    }
    if (downPayment < carValue * 0.1 || downPayment >= carValue * 0.9) {
      setError('down');
      return;
    }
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
      // تقدير محلي إذا فشل الـ API — مثل تجربة دوز للتخطيط
      const principal = financed;
      const annualRate = 0.09;
      const r = annualRate / 12;
      const n = months;
      const monthly =
        r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      setResult({
        monthlyInstallment: Math.round(monthly),
        totalCost: Math.round(monthly * n + downPayment),
        currency: 'JOD',
        source: 'estimate',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <form
        onSubmit={handleCalculate}
        className="space-y-4 rounded-2xl border border-accent/25 bg-surface-soft p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">{t('carValue')}</label>
          <input
            type="number"
            min={1}
            value={carValue}
            onChange={(e) => setCarValue(Number(e.target.value))}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">{t('downPayment')}</label>
          <input
            type="number"
            min={0}
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value))}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          />
          <p className="mt-1 text-xs text-foreground/50">
            {t('downPct')}: {downPct}% {downHint}
            {' · '}
            {t('financedAmount')}: {formatPrice(financed, 'JOD')}
          </p>
          <p className="mt-1 text-[11px] text-foreground/40">
            {/* مطابق تقريباً لقيود دوز: 10%–أقل من 90% */}
            10% – &lt;90%
          </p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">{t('months')}</label>
          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          >
            {[12, 24, 36, 48, 60].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">{t('partner')}</label>
          <select
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          >
            <option value="">{t('internalEstimate')}</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameAr || p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-accent/15 bg-surface p-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-accent">{t('partnersTitle')}</p>
          <FinanceBankLogos compact />
        </div>


        {error === 'down' && (
          <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            الدفعة الأولى يجب أن تكون من 10% وأقل من 90% من سعر السيارة
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl border border-accent bg-accent/15 py-3 font-bold text-accent transition hover:bg-accent/25 disabled:opacity-50"
        >
          {loading ? '...' : t('calculate')}
        </button>
      </form>

      <div className="rounded-2xl border border-accent/25 bg-surface p-6">
        <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-accent">{t('infoTitle')}</h3>
        {result ? (
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-sm text-foreground/60">{t('monthlyInstallment')}</p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {formatPrice(result.monthlyInstallment, result.currency)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-accent/15 bg-surface-soft p-3">
                <p className="text-xs text-foreground/50">{t('financedAmount')}</p>
                <p className="mt-1 font-semibold text-foreground">{formatPrice(financed, result.currency)}</p>
              </div>
              <div className="rounded-xl border border-accent/15 bg-surface-soft p-3">
                <p className="text-xs text-foreground/50">{t('totalCost')}</p>
                <p className="mt-1 font-semibold text-foreground">
                  {formatPrice(result.totalCost, result.currency)}
                </p>
              </div>
            </div>
            <Link
              href={`/financing/apply?carValue=${carValue}&downPayment=${downPayment}`}
              className="inline-flex w-full items-center justify-center rounded-xl border border-accent bg-accent/15 py-3 text-sm font-bold text-accent hover:bg-accent/25"
            >
              {t('applyCta')}
            </Link>
            <p className="text-[11px] leading-relaxed text-foreground/45">{t('disclaimer')}</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3 text-sm text-foreground/60">
            <p>{t('info1')}</p>
            <p>{t('info2')}</p>
            <p>{t('info3')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
