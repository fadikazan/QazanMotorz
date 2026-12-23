'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Calculator, FileText, Send, ShieldCheck } from 'lucide-react';
import {
  FINANCE_YEARS_MAX,
  FINANCE_YEARS_MIN,
  computeBankOffers,
  mapPartnerToFinanceBank,
  type FinanceBank,
} from '@/lib/finance-banks';
import { getFinancingPartners } from '@/lib/api';
import { Money } from '@/components/money';
import { QUOTE_COMMISSION } from '@/lib/quote-commission';

type Props = {
  carId: string;
  carSlug: string;
  carTitle: string;
  carPrice: number;
  currency: string;
};

/** ثيم زجاجي شفاف لكل بنك + لمسة لونية خفيفة + حدود الهوية */
const themeCard: Record<FinanceBank['theme'], string> = {
  safwa:
    'border-emerald-400/40 bg-[rgba(8,28,24,0.38)] text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.28)] backdrop-blur-md',
  islamic:
    'border-[#FF5100]/45 bg-[rgba(16,22,14,0.38)] text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.28)] backdrop-blur-md',
  arab: 'border-sky-300/40 bg-[rgba(8,20,40,0.38)] text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.28)] backdrop-blur-md',
};

const themeBtn: Record<FinanceBank['theme'], string> = {
  safwa:
    'border border-emerald-300/50 bg-white/10 text-foreground backdrop-blur-sm hover:bg-emerald-400/15',
  islamic:
    'border border-[#FF5100]/70 bg-[#FF5100]/15 text-foreground backdrop-blur-sm hover:bg-[#FF5100]/28',
  arab: 'border border-sky-300/50 bg-white/10 text-foreground backdrop-blur-sm hover:bg-sky-400/15',
};

const themeAccent: Record<FinanceBank['theme'], string> = {
  safwa: 'text-emerald-200',
  islamic: 'text-[#FF8A4A]',
  arab: 'text-sky-200',
};

/** نقاط مائية ظاهرة فوق الزجاج */
const themeWatermarkPattern: Record<FinanceBank['theme'], string> = {
  safwa:
    'bg-[radial-gradient(circle_at_20%_20%,rgba(184,240,200,0.28)_0_1.6px,transparent_2px),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.14)_0_1.4px,transparent_2px)] bg-[length:20px_20px]',
  islamic:
    'bg-[radial-gradient(circle_at_30%_30%,rgba(255,81,0,0.28)_0_1.6px,transparent_2px),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.12)_0_1.4px,transparent_2px)] bg-[length:18px_18px]',
  arab: 'bg-[radial-gradient(circle_at_25%_25%,rgba(197,223,245,0.28)_0_1.6px,transparent_2px),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.12)_0_1.4px,transparent_2px)] bg-[length:22px_22px]',
};

export function CarFinanceOffers({ carId, carSlug, carTitle, carPrice, currency }: Props) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const priceOnRequest = !(carPrice > 0);
  const [years, setYears] = useState(7);
  const [banks, setBanks] = useState<FinanceBank[]>([]);
  const [banksLoaded, setBanksLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getFinancingPartners()
      .then((rows) => {
        if (cancelled) return;
        // فقط البنوك الظاهرة من الأدمن — لا نستخدم القائمة الثابتة كاحتياطي
        setBanks(Array.isArray(rows) ? rows.map(mapPartnerToFinanceBank) : []);
      })
      .catch(() => {
        if (!cancelled) setBanks([]);
      })
      .finally(() => {
        if (!cancelled) setBanksLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const yearMarks = useMemo(
    () => Array.from({ length: FINANCE_YEARS_MAX - FINANCE_YEARS_MIN + 1 }, (_, i) => FINANCE_YEARS_MAX - i),
    [],
  );

  function applyHref(bankId: string) {
    const params = new URLSearchParams({
      carId,
      carSlug,
      carTitle,
      carValue: String(carPrice),
      years: String(years),
      preferredBank: bankId,
      banks: bankId,
    });
    return `/financing/apply?${params.toString()}`;
  }

  function quoteHref(bankId?: string) {
    const params = new URLSearchParams({
      carId,
      carSlug,
      carValue: String(carPrice),
      currency,
    });
    if (bankId) params.set('preferredBank', bankId);
    return `/financing/bank-quote?${params.toString()}`;
  }

  // لا نعرض قسم التمويل إن لم يُفعَّل أي بنك من الأدمن
  if (!banksLoaded || banks.length === 0) return null;

  return (
    <section className="glass-shade mt-10 overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-accent/15 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-foreground">
                {isEn ? 'Halal financing' : 'التمويل الحلال'}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">
                <ShieldCheck className="h-3 w-3" />
                {isEn ? 'Halal · Murabaha' : 'حلال · مرابحة'}
              </span>
            </div>
            <p className="mt-1 max-w-xl text-sm text-foreground/60">
              {priceOnRequest
                ? isEn
                  ? 'Our partner Islamic banks — inquire for terms. Price is on request for this vehicle.'
                  : 'شركاؤنا من البنوك الإسلامية — للاستفسار عن الشروط. سعر هذه السيارة عند الاستفسار.'
                : isEn
                  ? `Compare Islamic bank estimates, apply for financing, or request an official bank quotation (${QUOTE_COMMISSION.amount} JOD commission, paid by the customer before issue).`
                  : `قارن تقديرات البنوك الإسلامية، قدّم طلب تمويل، أو اطلب عرض سعر رسمي من البنك (عمولة ${QUOTE_COMMISSION.amount} د.ا يدفعها العميل قبل الإصدار).`}
            </p>
          </div>
        </div>

        {!priceOnRequest && (
          <Link
            href={quoteHref()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm font-bold text-accent hover:bg-accent/20"
          >
            <FileText className="h-4 w-4" />
            {isEn
              ? `Official quotation · ${QUOTE_COMMISSION.amount} JOD`
              : `عرض سعر رسمي · ${QUOTE_COMMISSION.amount} د.ا`}
          </Link>
        )}
      </div>

      <div
        className={`grid gap-5 p-5 lg:p-6 ${priceOnRequest ? '' : 'lg:grid-cols-[200px_1fr]'}`}
      >
        {!priceOnRequest && (
          <div className="glass-panel rounded-2xl p-4">
            <p className="mb-4 text-sm font-semibold text-foreground">
              {isEn ? 'Repayment period' : 'مدة السداد'}
            </p>
            <input
              type="range"
              min={FINANCE_YEARS_MIN}
              max={FINANCE_YEARS_MAX}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-accent"
              aria-label={isEn ? 'Years' : 'السنوات'}
            />
            <div className="mt-2 flex justify-between text-[11px] font-semibold text-foreground/55">
              {yearMarks.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYears(y)}
                  className={`min-w-[1.1rem] ${y === years ? 'text-accent' : ''}`}
                >
                  {y}
                </button>
              ))}
            </div>
            <p className="mt-4 rounded-xl border border-accent/25 bg-accent/10 py-2 text-center text-2xl font-bold text-accent">
              {years}
              <span className="ms-1 text-sm font-semibold text-foreground/60">
                {isEn ? 'yrs' : 'سنة'}
              </span>
            </p>
          </div>
        )}

        <div className="flex gap-4 overflow-x-auto pb-1">
          {banks.map((bank) => {
            const offers = priceOnRequest ? null : computeBankOffers(bank, carPrice, years);
            const offer = offers?.[0];

            return (
              <article
                key={bank.id}
                data-bank={bank.theme}
                className={`bank-offer relative flex w-[min(100%,280px)] shrink-0 flex-col overflow-hidden rounded-2xl border ${themeCard[bank.theme]}`}
              >
                {/* نقاط مائية + لوقو باهت فوق الزجاج */}
                <div className="bank-watermark pointer-events-none absolute inset-0" aria-hidden>
                  <div
                    className={`absolute inset-0 opacity-80 ${themeWatermarkPattern[bank.theme]}`}
                  />
                  <div className="absolute -bottom-10 -start-8 h-44 w-44 opacity-[0.12]">
                    <Image
                      src={bank.logo}
                      alt=""
                      fill
                      unoptimized
                      className="object-contain"
                      sizes="180px"
                    />
                  </div>
                  <div className="absolute -top-12 -end-10 h-36 w-36 rotate-12 opacity-[0.1]">
                    <Image
                      src={bank.logo}
                      alt=""
                      fill
                      unoptimized
                      className="object-contain"
                      sizes="160px"
                    />
                  </div>
                </div>

                <div className="relative z-[1] flex flex-1 flex-col p-4">
                  <div className="bank-logo relative mb-3 h-16 w-full sm:h-[4.25rem]">
                    <Image
                      src={bank.logo}
                      alt={isEn ? bank.nameEn : bank.nameAr}
                      fill
                      unoptimized
                      className="object-contain object-center"
                      sizes="280px"
                    />
                  </div>

                  <p className="text-sm font-bold">
                    {isEn ? bank.nameEn : bank.nameAr}
                  </p>
                  <p className="mt-0.5 text-[11px] text-foreground/65">
                    {isEn ? bank.productEn : bank.productAr}
                  </p>

                  {priceOnRequest || !offer ? (
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/70">
                      {isEn
                        ? 'Terms on request after viewing / inquiry.'
                        : 'الشروط عند الاستفسار أو بعد المعاينة.'}
                    </p>
                  ) : (
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-3 border-b border-accent/15 pb-2">
                        <dt className="text-foreground/60">{isEn ? 'Rate from' : 'النسبة'}</dt>
                        <dd className={`bank-value font-semibold ${themeAccent[bank.theme]}`}>
                          {isEn ? bank.rateFromLabelEn : bank.rateFromLabelAr}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-accent/15 pb-2">
                        <dt className="text-foreground/60">{isEn ? 'Term' : 'مدة السداد'}</dt>
                        <dd className="font-semibold">
                          {offer.years} {isEn ? 'yrs' : 'سنة'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-accent/15 pb-2">
                        <dt className="text-foreground/60">{isEn ? 'Down payment' : 'الدفعة الأولى'}</dt>
                        <dd className="font-semibold">
                          <Money amount={offer.downPayment} baseCurrency={currency} />
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-foreground/60">{isEn ? 'Monthly' : 'القسط الشهري'}</dt>
                        <dd className={`text-lg bank-value font-bold ${themeAccent[bank.theme]}`}>
                          <Money amount={offer.monthly} baseCurrency={currency} />
                        </dd>
                      </div>
                    </dl>
                  )}

                  <Link
                    href={applyHref(bank.id)}
                    className={`bank-apply mt-4 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${themeBtn[bank.theme]}`}
                  >
                    <Send className="h-4 w-4" />
                    {isEn ? 'Apply with this bank' : 'اطلب تمويل هذا البنك'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p className="border-t border-accent/10 px-5 py-3 text-[11px] text-foreground/40 sm:px-6">
        {isEn
          ? 'Estimates only. Final Murabaha terms are set by the bank. An official quotation is issued by the bank.'
          : 'أرقام تقديرية فقط. شروط المرابحة النهائية يحددها البنك. عرض السعر الرسمي يصدر عن البنك.'}
      </p>
    </section>
  );
}
