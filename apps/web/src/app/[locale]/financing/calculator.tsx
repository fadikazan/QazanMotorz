'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { getFinancingQuote, getFinancingPartners, type FinancingPartnerPublic } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { FinanceBankLogos } from '@/components/finance-bank-logos';

const DEFAULT_RATE = 0.049;
const DEFAULT_MIN_DOWN = 0.1;
const ratePct = (rate: number) => `${Math.round(rate * 1000) / 10}%`;

export default function FinancingCalculator() {
  const t = useTranslations('financing');
  const isEn = useLocale() === 'en';
  const searchParams = useSearchParams();
  const [carValue, setCarValue] = useState(Number(searchParams.get('carValue')) || 25000);
  const [downPayment, setDownPayment] = useState(Number(searchParams.get('downPayment')) || 5000);
  const [months, setMonths] = useState(48);
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<FinancingPartnerPublic[]>([]);
  const partner = partners.find((p) => p.id === partnerId);
  const rate = partner?.profitRate != null && partner.profitRate >= 0 ? Number(partner.profitRate) : DEFAULT_RATE;
  const minDown =
    partner?.minDownPaymentPct != null
      ? Math.max(DEFAULT_MIN_DOWN, Number(partner.minDownPaymentPct) / 100)
      : DEFAULT_MIN_DOWN;
  const [result, setResult] = useState<{
    monthlyInstallment: number;
    totalCost: number;
    currency: string;
    source?: string;
    inputs: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const financed = Math.max(0, carValue - downPayment);
  const downPct = carValue > 0 ? Math.round((downPayment / carValue) * 1000) / 10 : 0;

  const minPayment = Math.ceil(carValue * minDown);
  const maxPayment = Math.ceil(carValue * .9) - 1;
  const valid = carValue > 0 && downPayment >= minPayment && downPayment <= maxPayment;
  const inputs = JSON.stringify([carValue, downPayment, months, partnerId, rate]);
  const totalFinanced = financed * (1 + rate * months / 12);
  const estimate = valid ? {
    monthlyInstallment: totalFinanced / months,
    totalCost: totalFinanced + downPayment,
    currency: 'JOD',
  } : null;
  const shown = valid && result?.inputs === inputs ? result : estimate;
  const monthlyText = shown ? formatPrice(shown.monthlyInstallment, shown.currency) : '—';

  useEffect(() => {
    getFinancingPartners()
      .then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        setPartners(list);
        setPartnerId((id) => id || list[0]?.id || '');
      })
      .catch(() => setPartners([]));
  }, []);

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (carValue <= 0) {
      setError('invalid');
      return;
    }
    if (!valid) {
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
      setResult({ ...quote, inputs });
    } catch {
      setResult(null);
      setError('offline');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <form
        onSubmit={handleCalculate}
        onChange={() => { setResult(null); setError(''); }}
        className="space-y-4 rounded-2xl border border-accent/25 bg-surface-soft p-6 shadow-sm"
      >
        <div>
          <label htmlFor="car-price" className="mb-1 block text-sm font-medium text-foreground">{t('carValue')}</label>
          <input
            type="number"
            id="car-price" min={1}
            value={carValue}
            onChange={(e) => {
              const next = Number(e.target.value);
              setCarValue(next);
              setDownPayment(Math.round(next * Math.min(.89, Math.max(minDown, carValue ? downPayment / carValue : .2))));
            }}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          />
        </div>
        <div className="rounded-2xl border border-accent/20 bg-accent/5 p-4">
          <p className="text-sm font-semibold">{isEn ? 'Estimated monthly instalment' : 'القسط الشهري التقديري'}</p>
          <output aria-live="polite" className="my-1 block text-3xl font-bold tabular-nums text-accent" dir="ltr">{monthlyText}</output>
          <p className="text-xs text-foreground/70">{isEn ? 'Annual profit rate' : 'نسبة المرابحة السنوية'} {ratePct(rate)} · {months} {isEn ? 'months' : 'شهر'}</p>
        </div>
        <div>
          <label htmlFor="down-payment" className="mb-1 block text-sm font-medium text-foreground">{t('downPayment')}</label>
          <input
            type="number"
            id="down-payment" min={0}
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value))}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          />
          <input type="range" aria-label={t('downPayment')} className="mt-2 h-6 w-full cursor-pointer accent-accent"
            min={minPayment} max={Math.max(minPayment, maxPayment)} step={1}
            disabled={minPayment >= maxPayment} value={Math.min(maxPayment, Math.max(minPayment, downPayment))}
            onChange={e=>setDownPayment(Number(e.target.value))} />
          <p className="mt-1 text-xs text-foreground/70">
            {t('downPct')} {downPct}%
            {' · '}
            {t('financedAmount')}: {formatPrice(financed, 'JOD')}
          </p>
          <p className="mt-1 text-xs text-foreground/70">
            {isEn
              ? `Down payment: ${ratePct(minDown)} to under 90% of the car price`
              : `الدفعة الأولى: من ${ratePct(minDown)} إلى أقل من 90% من سعر السيارة`}
          </p>
        </div>
        <div>
          <label htmlFor="finance-term" className="flex justify-between gap-3 text-sm font-medium">{t('months')} <b className="text-accent">{months}</b></label>
          <input type="range" id="finance-term" className="mt-1 h-6 w-full cursor-pointer accent-accent" min={12} max={84} step={12}
            value={months} onChange={(e) => setMonths(Number(e.target.value))} />
          <div className="flex justify-between text-xs text-foreground/65">{[12,24,36,48,60,72,84].map(n=>
            <button key={n} type="button" onClick={()=>{setMonths(n); setResult(null); setError('');}} className={n===months?'p-1 font-bold text-accent':'p-1'}>{n}</button>
          )}</div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">{t('partner')}</label>
          <select
            aria-label={t('partner')} value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            className="w-full rounded-lg border border-accent/35 bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent"
          >
            {partners.length === 0 && <option value="">{t('internalEstimate')}</option>}
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {(isEn ? p.nameEn : p.nameAr) || p.name} —{' '}
                {isEn ? 'profit' : 'نسبة المرابحة'}{' '}
                {ratePct(p.profitRate != null && p.profitRate >= 0 ? Number(p.profitRate) : DEFAULT_RATE)}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-accent/15 bg-surface p-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-accent">{t('partnersTitle')}</p>
          <FinanceBankLogos compact />
        </div>


        {error === 'offline' && <p role="status" className="text-sm">{isEn ? 'Quote unavailable. Showing the local estimate.' : 'تعذّر جلب العرض. يظهر التقدير المحلي.'}</p>}
        {!valid && (
          <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            {isEn
              ? `Down payment must be from ${ratePct(minDown)} to under 90% of the car price.`
              : `الدفعة الأولى يجب أن تكون من ${ratePct(minDown)} وأقل من 90% من سعر السيارة.`}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !valid}
          className="w-full rounded-xl border border-accent bg-accent/15 py-3 font-bold text-accent transition hover:bg-accent/25 disabled:opacity-50"
        >
          {loading ? '...' : isEn ? 'Check financing quote' : 'تحقّق من عرض التمويل'}
        </button>
      </form>

      <div className="rounded-2xl border border-accent/25 bg-surface p-6">
        <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-accent">{t('infoTitle')}</h3>
        {shown ? (
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-sm text-foreground/60">{t('monthlyInstallment')}</p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {formatPrice(shown.monthlyInstallment, shown.currency)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-accent/15 bg-surface-soft p-3">
                <p className="text-xs text-foreground/50">{t('financedAmount')}</p>
                <p className="mt-1 font-semibold text-foreground">{formatPrice(financed, shown.currency)}</p>
              </div>
              <div className="rounded-xl border border-accent/15 bg-surface-soft p-3">
                <p className="text-xs text-foreground/50">{t('totalCost')}</p>
                <p className="mt-1 font-semibold text-foreground">
                  {formatPrice(shown.totalCost, shown.currency)}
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
