'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { ArrowRight, CreditCard, FileText, Lock, Printer, ShieldCheck } from 'lucide-react';
import {
  mapPartnerToFinanceBank,
  type FinanceBank,
} from '@/lib/finance-banks';
import { getFinancingPartners } from '@/lib/api';
import { getTempCarAd, getCarQuoteMeta } from '@/lib/temp-car-ads';
import { SITE } from '@/lib/navigation';
import { PaymentMethodsBadges } from '@/components/payment-methods-badges';
import {
  QUOTE_COMMISSION,
  detectCardBrand,
  formatCardNumber,
  getQuotePayment,
  isValidCardNumber,
  makePaymentId,
  saveQuotePayment,
} from '@/lib/quote-commission';
import { ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';
import { isValidPhone, phoneErrorMessage } from '@/lib/phone';

function nextInvoiceNo() {
  if (typeof window === 'undefined') return '0001';
  const key = 'qazan-quote-invoice-seq';
  const n = Number(localStorage.getItem(key) || '41') + 1;
  localStorage.setItem(key, String(n));
  return String(n).padStart(4, '0');
}

function formatDateAr(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd} - ${mm} - ${yyyy}`;
}

function formatMoney(n: number) {
  return `${n.toLocaleString('en-US')} د.ا`;
}

function VehicleQuoteContent() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const router = useRouter();
  const params = useSearchParams();

  const carSlug = params.get('carSlug') ?? params.get('car') ?? '';
  const car = carSlug ? getTempCarAd(carSlug) : undefined;
  const meta = car
    ? getCarQuoteMeta(car)
    : {
        make: params.get('make') || '—',
        makeEn: params.get('make') || '—',
        model: params.get('model') || params.get('carTitle') || '—',
        modelEn: params.get('model') || params.get('carTitle') || '—',
        trim: params.get('trim') || '',
        year: Number(params.get('year')) || new Date().getFullYear(),
        chassis: params.get('chassis') || '—',
        colorAr: params.get('color') || 'أبيض',
        colorEn: 'White',
        mileage: Number(params.get('mileage') || 0),
        price: Number(params.get('carValue')) || 0,
        currency: params.get('currency') || 'JOD',
      };

  const hasCustomerData =
    Boolean(params.get('customerName')?.trim()) &&
    Boolean(params.get('phone')?.trim()) &&
    Boolean(params.get('bankId'));

  const paymentId = params.get('paymentId') ?? '';
  const payment = paymentId ? getQuotePayment(paymentId) : undefined;
  const isPaid = params.get('paid') === '1' && Boolean(payment);

  const [name1, setName1] = useState('');
  const [name2, setName2] = useState('');
  const [name3, setName3] = useState('');
  const [name4, setName4] = useState('');
  const [phone, setPhone] = useState(params.get('phone') ?? '');
  const [banks, setBanks] = useState<FinanceBank[]>([]);
  const [bankId, setBankId] = useState(
    params.get('bankId') ?? params.get('preferredBank') ?? '',
  );
  const [error, setError] = useState('');

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getFinancingPartners()
      .then((rows) => {
        if (cancelled) return;
        const list = Array.isArray(rows) ? rows.map(mapPartnerToFinanceBank) : [];
        setBanks(list);
        setBankId((prev) => {
          const fromUrl = params.get('bankId') || params.get('preferredBank') || prev;
          if (fromUrl && list.some((b) => b.id === fromUrl)) return fromUrl;
          return list[0]?.id ?? '';
        });
      })
      .catch(() => {
        if (!cancelled) setBanks([]);
      });
    return () => {
      cancelled = true;
    };
  }, [params]);

  const customerName = useMemo(() => {
    if (hasCustomerData) return (params.get('customerName') || '').trim();
    return [name1, name2, name3, name4].map((s) => s.trim()).filter(Boolean).join(' ');
  }, [hasCustomerData, params, name1, name2, name3, name4]);

  const bank =
    banks.find((b) => b.id === (params.get('bankId') || bankId)) || banks[0];
  const quotePhone = (params.get('phone') || phone).trim();
  const issuedAt = formatDateAr();
  const validUntil = formatDateAr(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const brand = detectCardBrand(cardNumber);

  const carTypeLabel = `${meta.makeEn} ${meta.modelEn}`;
  const classLabel = meta.modelEn;
  const mileageLabel =
    meta.mileage === 0
      ? isEn
        ? 'Zero 0000'
        : 'زيرو 0000'
      : `${meta.mileage.toLocaleString('en-US')} ${isEn ? 'km' : 'كم'}`;

  function buildBaseParams(extra: Record<string, string> = {}) {
    return new URLSearchParams({
      carSlug,
      carId: car?.id || params.get('carId') || '',
      carValue: String(meta.price),
      currency: meta.currency,
      make: meta.make,
      model: meta.model,
      year: String(meta.year),
      chassis: meta.chassis,
      color: meta.colorAr,
      mileage: String(meta.mileage),
      customerName: params.get('customerName') || customerName,
      phone: params.get('phone') || phone.trim(),
      bankId: params.get('bankId') || bankId,
      invoice: params.get('invoice') || nextInvoiceNo(),
      ...extra,
    });
  }

  function handleCustomerSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parts = [name1, name2, name3, name4].map((s) => s.trim());
    if (parts.some((p) => !p)) {
      setError(isEn ? 'Enter full name in 4 parts.' : 'أدخل الاسم من أربعة مقاطع.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError(phoneErrorMessage(isEn));
      return;
    }
    if (!bankId) {
      setError(isEn ? 'Select a bank.' : 'اختر البنك المراد توجيه العرض إليه.');
      return;
    }

    const q = buildBaseParams({
      customerName: parts.join(' '),
      phone: phone.trim(),
      bankId,
      invoice: nextInvoiceNo(),
      step: 'pay',
    });
    router.replace(`/financing/bank-quote?${q.toString()}`);
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!ONLINE_PAYMENTS_ENABLED) return;
    setError('');

    if (!cardName.trim()) {
      setError(isEn ? 'Enter the name on the card.' : 'أدخل الاسم كما يظهر على البطاقة.');
      return;
    }
    if (!isValidCardNumber(cardNumber)) {
      setError(isEn ? 'Invalid card number.' : 'رقم البطاقة غير صالح.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExp.trim())) {
      setError(isEn ? 'Expiry must be MM/YY.' : 'تاريخ الانتهاء بصيغة شهر/سنة (MM/YY).');
      return;
    }
    const [mmRaw, yyRaw] = cardExp.split('/');
    const mm = Number(mmRaw);
    const yy = Number(yyRaw);
    if (!Number.isFinite(mm) || mm < 1 || mm > 12 || !Number.isFinite(yy)) {
      setError(isEn ? 'Invalid expiry month.' : 'شهر الانتهاء غير صالح.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardCvv.trim())) {
      setError(isEn ? 'Invalid CVV.' : 'رمز الأمان (CVV) غير صالح.');
      return;
    }

    setPaying(true);
    try {
      // محاكاة بوابة الدفع — لاحقاً تُستبدل بـ HyperPay / Stripe دون حفظ بيانات البطاقة عندنا
      await new Promise((r) => setTimeout(r, 1200));

      const digits = cardNumber.replace(/\D/g, '');
      const id = makePaymentId();
      saveQuotePayment({
        id,
        paidAt: new Date().toISOString(),
        amount: QUOTE_COMMISSION.amount,
        currency: QUOTE_COMMISSION.currency,
        customerName: params.get('customerName') || customerName,
        phone: params.get('phone') || phone,
        bankId: params.get('bankId') || bankId,
        carSlug,
        cardLast4: digits.slice(-4),
        brand: detectCardBrand(digits),
      });

      const q = buildBaseParams({
        paid: '1',
        paymentId: id,
        step: 'done',
      });
      router.replace(`/financing/bank-quote?${q.toString()}`);
    } catch {
      setError(isEn ? 'Payment failed. Try again.' : 'فشل الدفع. حاول مجدداً.');
    } finally {
      setPaying(false);
    }
  }

  const field =
    'w-full rounded-xl border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';

  /* ——— النموذج ——— */
  if (!hasCustomerData) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link
          href={carSlug ? `/cars/${carSlug}` : '/financing'}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-foreground/70 hover:text-accent"
        >
          <ArrowRight className="h-4 w-4" />
          {isEn ? 'Back' : 'رجوع'}
        </Link>

        <div className="rounded-3xl border border-accent/20 bg-surface-soft p-6 sm:p-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-accent">
            <FileText className="h-3.5 w-3.5" />
            {isEn ? 'Vehicle quotation' : 'عرض سعر مركبة'}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            {isEn ? 'Request a quotation' : 'طلب إصدار عرض سعر'}
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            {isEn
              ? `After entering your details you will pay a ${QUOTE_COMMISSION.amount} JOD advance commission by card before receiving the quotation.`
              : `بعد إدخال بياناتك تُدفع عمولة مقدّمة ${QUOTE_COMMISSION.amount} د.ا بالبطاقة قبل تسليم عرض السعر.`}
          </p>

          <div className="mt-4 rounded-xl border border-accent/15 bg-surface p-4 text-sm text-foreground/75">
            <p className="font-semibold text-foreground">{carTypeLabel}</p>
            <p className="mt-1">
              {isEn ? 'Vehicle price' : 'سعر المركبة'}:{' '}
              <strong className="text-accent">{formatMoney(meta.price)}</strong>
            </p>
            <p className="mt-1">
              {isEn ? 'Quotation commission' : 'عمولة عرض السعر'}:{' '}
              <strong>{formatMoney(QUOTE_COMMISSION.amount)}</strong>
            </p>
          </div>

          <form onSubmit={handleCustomerSubmit} className="mt-6 space-y-4">
            <div>
              <p className="mb-2 text-sm font-semibold text-foreground">
                {isEn ? 'Full name (4 parts)' : 'الاسم الرباعي'}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <input required className={field} placeholder={isEn ? 'First' : 'الاسم'} value={name1} onChange={(e) => setName1(e.target.value)} />
                <input required className={field} placeholder={isEn ? 'Father' : 'الأب'} value={name2} onChange={(e) => setName2(e.target.value)} />
                <input required className={field} placeholder={isEn ? 'Grandfather' : 'الجد'} value={name3} onChange={(e) => setName3(e.target.value)} />
                <input required className={field} placeholder={isEn ? 'Family' : 'العائلة'} value={name4} onChange={(e) => setName4(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-foreground">
                {isEn ? 'Phone' : 'رقم الهاتف'}
              </label>
              <input
                required
                type="tel"
                inputMode="tel"
                dir="ltr"
                className={field}
                placeholder="07xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-foreground">
                {isEn ? 'Bank for this quotation' : 'البنك المراد تقديم عرض السعر إليه'}
              </p>
              <div className="space-y-2">
                {banks.length === 0 && (
                  <p className="text-sm text-foreground/55">
                    {isEn
                      ? 'No active banks on the site right now.'
                      : 'لا توجد بنوك ظاهرة على الموقع حالياً.'}
                  </p>
                )}
                {banks.map((b) => (
                  <label
                    key={b.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 transition ${
                      bankId === b.id
                        ? 'border-accent bg-accent/10'
                        : 'border-foreground/15 hover:border-accent/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="bank"
                      checked={bankId === b.id}
                      onChange={() => setBankId(b.id)}
                      className="accent-accent"
                    />
                    <span className="bank-logo relative h-12 w-28 shrink-0 overflow-hidden rounded-lg bg-black sm:h-14 sm:w-32">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.logo} alt="" className="h-full w-full object-contain p-1.5" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {isEn ? b.nameEn : b.formalNameAr}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent bg-accent/20 py-3.5 text-sm font-bold text-accent hover:bg-accent/30"
            >
              <CreditCard className="h-4 w-4" />
              {isEn ? 'Continue to card payment' : 'متابعة لدفع العمولة بالبطاقة'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ——— الدفع ——— */
  if (!isPaid) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <button
          type="button"
          onClick={() =>
            router.replace(
              `/financing/bank-quote?carSlug=${encodeURIComponent(carSlug)}&carValue=${meta.price}`,
            )
          }
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-foreground/70 hover:text-accent"
        >
          <ArrowRight className="h-4 w-4" />
          {isEn ? 'Back to details' : 'تعديل البيانات'}
        </button>

        <div className="rounded-3xl border border-accent/20 bg-surface-soft p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[11px] font-bold text-accent">
              <Lock className="h-3.5 w-3.5" />
              {isEn ? 'Secure card payment' : 'دفع آمن بالبطاقة'}
            </span>
            <PaymentMethodsBadges compact />
          </div>

          <h1 className="text-2xl font-bold text-foreground">
            {isEn ? 'Pay quotation commission' : 'دفع عمولة عرض السعر'}
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            {isEn
              ? 'The quotation is issued only after paying the advance commission.'
              : 'لا يُسلَّم عرض السعر إلا بعد دفع العمولة المقدّمة.'}
          </p>

          <div className="mt-4 space-y-2 rounded-xl border border-accent/15 bg-surface p-4 text-sm">
            <p>
              <span className="text-foreground/55">{isEn ? 'Customer' : 'العميل'}:</span>{' '}
              <strong>{params.get('customerName')}</strong>
            </p>
            <p>
              <span className="text-foreground/55">{isEn ? 'Phone' : 'الهاتف'}:</span>{' '}
              <strong>{params.get('phone')}</strong>
            </p>
            <p>
              <span className="text-foreground/55">{isEn ? 'Bank' : 'البنك'}:</span>{' '}
              <strong>{bank?.formalNameAr ?? bank?.nameAr}</strong>
            </p>
            <p className="pt-2 text-lg font-bold text-accent">
              {isEn ? 'Amount due' : 'المبلغ المستحق'}: {formatMoney(QUOTE_COMMISSION.amount)}
            </p>
          </div>

          {QUOTE_COMMISSION.demoMode && (
            <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100/90">
              {isEn
                ? 'Online payment is not available yet — contact us on WhatsApp or by phone.'
                : 'الدفع الإلكتروني غير متاح حالياً — تواصل معنا عبر واتساب أو الهاتف.'}
            </p>
          )}

          <form onSubmit={handlePay} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold">{isEn ? 'Name on card' : 'الاسم على البطاقة'}</label>
              <input
                required
                className={field}
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                autoComplete="cc-name"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">{isEn ? 'Card number' : 'رقم البطاقة'}</label>
              <div className="relative">
                <input
                  required
                  inputMode="numeric"
                  className={`${field} pe-16`}
                  placeholder="XXXX XXXX XXXX XXXX"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  autoComplete="cc-number"
                />
                <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-foreground/45">
                  {brand === 'visa' ? 'Visa' : brand === 'mastercard' ? 'MC' : 'Card'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold">{isEn ? 'Expiry' : 'الانتهاء'}</label>
                <input
                  required
                  className={field}
                  placeholder="MM/YY"
                  value={cardExp}
                  onChange={(e) => {
                    let v = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                    if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                    setCardExp(v);
                  }}
                  autoComplete="cc-exp"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">CVV</label>
                <input
                  required
                  inputMode="numeric"
                  className={field}
                  placeholder="•••"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  autoComplete="cc-csc"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={paying || !ONLINE_PAYMENTS_ENABLED}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent bg-accent/20 py-3.5 text-sm font-bold text-accent hover:bg-accent/30 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CreditCard className="h-4 w-4" />
              {!ONLINE_PAYMENTS_ENABLED
                ? isEn
                  ? 'Online payment coming soon'
                  : 'الدفع الإلكتروني قريباً'
                : paying
                ? isEn
                  ? 'Processing…'
                  : 'جاري الدفع…'
                : isEn
                  ? `Pay ${QUOTE_COMMISSION.amount} JOD & get quotation`
                  : `ادفع ${QUOTE_COMMISSION.amount} د.ا واستلم العرض`}
            </button>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-foreground/45">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              {isEn
                ? 'Card details are used only for this payment session and are not saved in Qazan Motors systems.'
                : 'تُستخدم بيانات البطاقة لهذه الجلسة فقط ولا تُحفظ في أنظمة قازان موتورز.'}
            </p>
          </form>
        </div>
      </div>
    );
  }

  /* ——— المستند بعد الدفع ——— */
  return (
    <div className="quote-print-root bg-surface pb-16 print:bg-white print:pb-0">
      <div className="no-print print:hidden mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-3 py-1.5 text-xs font-bold text-success">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isEn ? 'Commission paid' : 'تم دفع العمولة'} · {paymentId}
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent/15 px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent/25"
        >
          <Printer className="h-4 w-4" />
          {isEn ? 'Print / Save PDF' : 'طباعة / حفظ PDF'}
        </button>
      </div>

      <article
        dir="rtl"
        className="quote-sheet mx-auto max-w-4xl rounded-sm border border-slate-300 bg-white p-6 text-black shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-black pb-4">
          <div className="flex items-start gap-3">
            <div className="relative h-16 w-40 shrink-0">
              <Image
                src="/brand/qazan-logo-header-black.png"
                alt="Qazan Motors"
                fill
                className="object-contain object-right print:object-contain"
                sizes="160px"
                priority
              />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide sm:text-2xl">
                {isEn ? SITE.companyEn : SITE.companyAr}
              </h1>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-700 sm:text-sm">
                {isEn ? SITE.addressEn : SITE.address}
                <br />
                {isEn ? 'Phone' : 'هاتف'}: {SITE.phone}
              </p>
            </div>
          </div>
          <div className="text-sm">
            <p>
              <span className="font-semibold">رقم الفاتورة:</span>{' '}
              <span className="font-bold">{params.get('invoice') || '—'}</span>
            </p>
            <p className="mt-1">
              <span className="font-semibold">التاريخ:</span> {issuedAt}
            </p>
            {payment && (
              <p className="mt-1 text-xs text-slate-600">
                إيصال عمولة: {payment.id} ({formatMoney(payment.amount)})
              </p>
            )}
          </div>
        </header>

        <div className="my-6 text-center">
          <h2 className="inline-block border-b-2 border-black px-8 pb-1 text-2xl font-bold tracking-[0.35em]">
            عـــرض سعــر
          </h2>
          <p className="mt-2 text-sm text-slate-600">عرض سعر مركبة</p>
        </div>

        <div className="space-y-2 text-sm leading-relaxed sm:text-base">
          <p>
            <span className="font-semibold">موجه للسادة:</span>{' '}
            <span className="font-bold underline decoration-1 underline-offset-4">
              {bank?.formalNameAr ?? bank?.nameAr}
            </span>{' '}
            المحترمين
          </p>
          <p>
            <span className="font-semibold">بناءً على طلب السيد:</span>{' '}
            <span className="font-bold">{customerName}</span>
          </p>
          {quotePhone && (
            <p className="text-slate-700">
              <span className="font-semibold">هاتف العميل:</span> {quotePhone}
            </p>
          )}
        </div>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-3 py-2 text-start font-bold">الوصف</th>
              <th className="w-20 border border-slate-400 px-3 py-2 text-center font-bold">العدد</th>
              <th className="w-32 border border-slate-400 px-3 py-2 text-center font-bold">السعر</th>
              <th className="w-32 border border-slate-400 px-3 py-2 text-center font-bold">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-3 py-3 align-top leading-7">
                <p>
                  <strong>نوع السيارة:</strong> {carTypeLabel}
                </p>
                <p>
                  <strong>الصنف:</strong> {classLabel}
                  {meta.trim ? ` / ${meta.trim}` : ''}
                </p>
                <p>
                  <strong>شاصي رقم:</strong> {meta.chassis}
                </p>
                <p>
                  <strong>سنة الصنع:</strong> {meta.year}
                  {'  '}
                  <strong>اللون:</strong> {meta.colorAr}
                  {'  '}
                  <strong>العداد:</strong> {mileageLabel}
                </p>
              </td>
              <td className="border border-slate-400 px-3 py-3 text-center align-top font-semibold">1</td>
              <td className="border border-slate-400 px-3 py-3 text-center align-top font-semibold">
                {formatMoney(meta.price)}
              </td>
              <td className="border border-slate-400 px-3 py-3 text-center align-top font-bold">
                {formatMoney(meta.price)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="max-w-xl leading-relaxed text-slate-700">
            عرض السعر هذا لغاية أسبوع من تاريخ هذا الكتاب
            {validUntil ? ` (حتى ${validUntil})` : ''}.
          </p>
          <div className="quote-total min-w-[12rem] border border-slate-400 bg-slate-50 px-4 py-3 text-center">
            <p className="text-xs font-semibold text-slate-600">المجموع</p>
            <p className="mt-1 text-lg font-bold">{formatMoney(meta.price)}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <div>
            <div className="mb-8 w-44 border-b border-black" />
            <p className="text-sm font-semibold">ختم / توقيع شركة قازان</p>
          </div>
          <div>
            <div className="mb-8 w-44 border-b border-black" />
            <p className="text-sm font-semibold">توقيع العميل</p>
          </div>
        </div>

        <p className="mt-8 text-[11px] leading-relaxed text-slate-600">
          يُعدّ هذا المستند عرض سعر تجارياً صادراً عن شركة قازان لتجارة السيارات بناءً على طلب العميل المذكور أعلاه،
          وموجّهاً للجهة المحددة فيه لغايات إتمام إجراءات الشراء أو التمويل وفق الأنظمة المعمول بها. الأسعار والضرائب
          الواردة هنا سارية لمدة أسبوع من تاريخ الإصدار ما لم يُتفق على خلاف ذلك كتابةً. تخضع الصفقة النهائية لعقود
          البيع وشروط الجهة المموّلة إن وُجدت، ولا يُعدّ هذا العرض التزاماً تمويلياً من الشركة أو موافقة ائتمانية من
          أي بنك. أي تعديل على المواصفات أو السعر يتطلب إصداراً جديداً لعرض السعر. صدر المستند بعد استيفاء عمولة
          إصدار عرض السعر بموجب إيصال الدفع المرفق رقمه أعلاه.
        </p>
      </article>
    </div>
  );
}

export default function BankQuotePage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-foreground/50">...</p>}>
      <VehicleQuoteContent />
    </Suspense>
  );
}
