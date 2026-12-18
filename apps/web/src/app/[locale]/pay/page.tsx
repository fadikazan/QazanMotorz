'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { ArrowRight, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { PaymentMethodsBadges } from '@/components/payment-methods-badges';
import { getTempCarAd } from '@/lib/temp-car-ads';
import { samplePlates } from '@/lib/plates';
import { SITE } from '@/lib/navigation';
import {
  DEMO_PAY,
  detectCardBrand,
  formatCardNumber,
  formatMoneyJod,
  getDemoPayment,
  isValidCardNumber,
  makePaymentId,
  plateReserveAmount,
  saveDemoPayment,
  ONLINE_PAYMENTS_ENABLED,
  type DemoPayKind,
} from '@/lib/demo-payments';

function resolveCheckout(kind: DemoPayKind, ref: string, amountParam: string | null, labelParam: string | null) {
  if (kind === 'deposit') {
    const car = getTempCarAd(ref);
    const title = car
      ? `${car.make} ${car.model} ${car.trim}`
      : labelParam || ref;
    const titleEn = car ? `${car.makeEn} ${car.modelEn} ${car.trimEn}` : title;
    return {
      amount: amountParam ? Number(amountParam) : DEMO_PAY.deposit.amount,
      titleAr: title,
      titleEn,
      subtitleAr: 'عربون حجز السيارة',
      subtitleEn: 'Vehicle reservation deposit',
    };
  }

  if (kind === 'plate') {
    const plate = samplePlates.find((p) => p.id === ref);
    const price = plate?.price ?? DEMO_PAY.plateReserve.amount;
    const amount = amountParam ? Number(amountParam) : plateReserveAmount(price);
    return {
      amount,
      titleAr: plate ? `لوحة ${plate.number}` : labelParam || ref,
      titleEn: plate ? `Plate ${plate.number}` : labelParam || ref,
      subtitleAr: 'عربون حجز رقم مميز',
      subtitleEn: 'Special plate reservation',
    };
  }

  if (kind === 'bundle') {
    const [carId, plateId] = ref.split(':');
    const plate = samplePlates.find((p) => p.id === plateId);
    const label = labelParam || (plate ? `باقة + ${plate.number}` : ref);
    return {
      amount: amountParam ? Number(amountParam) : DEMO_PAY.bundleReserve.amount,
      titleAr: label,
      titleEn: labelParam || (plate ? `Bundle + ${plate.number}` : ref),
      subtitleAr: 'عربون حجز باقة سيارة + رقم',
      subtitleEn: 'Car + plate bundle reservation',
      backHref: carId ? `/inventory/${carId}` : '/inventory',
    };
  }

  // commission
  return {
    amount: amountParam ? Number(amountParam) : DEMO_PAY.commission.amount,
    titleAr: labelParam || 'عرض سعر بنكي',
    titleEn: labelParam || 'Bank quotation',
    subtitleAr: 'عمولة إصدار عرض السعر',
    subtitleEn: 'Quotation commission',
  };
}

function PayCheckout() {
  const t = useTranslations('pay');
  const locale = useLocale();
  const isEn = locale === 'en';
  const router = useRouter();
  const params = useSearchParams();

  const kind = (params.get('kind') || 'deposit') as DemoPayKind;
  const ref = params.get('ref') || '';
  const paidId = params.get('paid') || '';
  const paidRec = paidId ? getDemoPayment(paidId) : undefined;

  const checkout = useMemo(
    () => resolveCheckout(kind, ref, params.get('amount'), params.get('label')),
    [kind, ref, params],
  );

  const backHref =
    ('backHref' in checkout && checkout.backHref) ||
    (kind === 'plate'
      ? '/plates'
      : kind === 'bundle'
        ? ref.includes(':')
          ? `/inventory/${ref.split(':')[0]}`
          : '/inventory'
        : kind === 'deposit' && ref
          ? ref.startsWith('http') || ref.includes('/')
            ? `/inventory/${ref}`
            : `/cars/${ref}`
          : kind === 'commission'
            ? '/financing'
            : '/');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const brand = detectCardBrand(cardNumber);
  const field =
    'w-full rounded-xl border border-foreground/25 bg-surface px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-accent';

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !phone.trim()) {
      setError(isEn ? 'Enter your name and phone.' : 'أدخل الاسم ورقم الهاتف.');
      return;
    }
    if (!isValidCardNumber(cardNumber)) {
      setError(isEn ? 'Invalid card number.' : 'رقم البطاقة غير صالح.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExp)) {
      setError(isEn ? 'Use expiry MM/YY.' : 'صيغة الانتهاء: شهر/سنة');
      return;
    }
    if (cardCvv.length < 3) {
      setError(isEn ? 'Enter CVV.' : 'أدخل رمز CVV.');
      return;
    }

    setPaying(true);
    await new Promise((r) => setTimeout(r, 900));

    const id = makePaymentId();
    const digits = cardNumber.replace(/\D/g, '');
    saveDemoPayment({
      id,
      kind,
      paidAt: new Date().toISOString(),
      amount: checkout.amount,
      currency: DEMO_PAY.currency,
      customerName: customerName.trim(),
      phone: phone.trim(),
      ref,
      label: isEn ? checkout.titleEn : checkout.titleAr,
      cardLast4: digits.slice(-4),
      brand,
    });

    setPaying(false);
    router.replace(`/pay?kind=${kind}&ref=${encodeURIComponent(ref)}&paid=${id}`);
  }

  if (paidRec) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-3xl border border-accent/25 bg-surface-soft p-6 sm:p-8 text-center">
          <p className="text-sm font-bold text-accent">{t('successTitle')}</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">{paidRec.label}</h1>
          <p className="mt-3 text-lg font-bold text-foreground">
            {formatMoneyJod(paidRec.amount, isEn)}
          </p>
          <p className="mt-2 text-sm text-foreground/60">
            {t('receipt')}: {paidRec.id}
          </p>
          <p className="mt-1 text-xs text-foreground/45">
            **** {paidRec.cardLast4} · {paidRec.brand.toUpperCase()}
          </p>
          <PaymentMethodsBadges className="mt-6 justify-center" compact />
          <p className="mt-4 text-[11px] text-foreground/45">{t('demoNote')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={backHref}
              className="rounded-full border border-accent/40 bg-accent/15 px-5 py-2.5 text-sm font-bold text-accent"
            >
              {t('back')}
            </Link>
            <Link href="/" className="rounded-full border border-foreground/25 px-5 py-2.5 text-sm font-bold text-foreground">
              {t('home')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!ref && kind !== 'commission') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-foreground/70">{t('missingRef')}</p>
        <Link href="/" className="mt-4 inline-block text-accent underline">
          {t('home')}
        </Link>
      </div>
    );
  }

  if (!ONLINE_PAYMENTS_ENABLED) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-foreground/75">{t('demoNote')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${SITE.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-green-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            {isEn ? 'WhatsApp' : 'واتساب'}
          </a>
          <Link href={backHref} className="rounded-xl border border-accent/40 px-5 py-2.5 text-sm font-semibold text-accent">
            {isEn ? 'Back' : 'رجوع'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-foreground/70 hover:text-accent"
      >
        <ArrowRight className="h-4 w-4" />
        {t('back')}
      </Link>

      <div className="rounded-3xl border border-accent/20 bg-surface-soft p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[11px] font-bold text-accent">
            <Lock className="h-3.5 w-3.5" />
            {t('secure')}
          </span>
          <PaymentMethodsBadges compact />
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          {isEn ? checkout.subtitleEn : checkout.subtitleAr}
        </h1>
        <p className="mt-1 text-sm text-foreground/65">
          {isEn ? checkout.titleEn : checkout.titleAr}
        </p>

        <p className="mt-4 text-lg font-bold text-accent">
          {t('amountDue')}: {formatMoneyJod(checkout.amount, isEn)}
        </p>

        {DEMO_PAY.demoMode && (
          <p className="mt-3 rounded-xl border border-foreground/20 bg-surface px-3 py-2 text-[11px] leading-relaxed text-foreground/65">
            {t('demoNote')}
          </p>
        )}

        <form onSubmit={handlePay} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">{t('name')}</label>
            <input required className={field} value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">{t('phone')}</label>
            <input
              required
              type="tel"
              inputMode="tel"
              className={field}
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">{t('cardName')}</label>
            <input required className={field} value={cardName} onChange={(e) => setCardName(e.target.value)} autoComplete="cc-name" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">{t('cardNumber')}</label>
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
              <label className="mb-1 block text-sm font-semibold">{t('expiry')}</label>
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
            <p className="rounded-xl border border-foreground/30 bg-surface px-4 py-3 text-sm text-foreground">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={paying}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent bg-accent/20 py-3.5 text-sm font-bold text-accent hover:bg-accent/30 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {paying ? t('processing') : `${t('pay')} ${formatMoneyJod(checkout.amount, isEn)}`}
          </button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-foreground/45">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            {t('privacy')}
          </p>
        </form>
      </div>
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-foreground/50">...</p>}>
      <PayCheckout />
    </Suspense>
  );
}
