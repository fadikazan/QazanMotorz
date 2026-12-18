'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CreditCard,
  MessageCircle,
  Package,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Money } from '@/components/money';
import { JordanPlate } from '@/components/jordan-plate';
import { SITE } from '@/lib/navigation';
import { payHref, DEMO_PAY, ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';
import { PayLink } from '@/components/pay-link';

export type BundlePlateOption = {
  id: string;
  number: string;
  price: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  discountAmount?: number;
  currency?: string;
};

export type CarPlateBundleInfo = {
  carPrice: number;
  currency: string;
  carId: string;
  carTitle: string;
  /** رقم افتراضي إن وُجد من إعداد السيارة */
  preferredPlateId?: string | null;
  plates: BundlePlateOption[];
};

function discountAmount(plate: BundlePlateOption): number {
  if (typeof plate.discountAmount === 'number') return plate.discountAmount;
  if (plate.discountType === 'fixed') {
    return Math.min(Math.round(plate.discountValue || 0), Math.round(plate.price));
  }
  return Math.min(
    Math.round((plate.price || 0) * ((plate.discountValue || 0) / 100)),
    Math.round(plate.price),
  );
}

function bundlePrice(carPrice: number, plate: BundlePlateOption): number {
  return Math.max(0, Math.round(carPrice) + Math.round(plate.price) - discountAmount(plate));
}

/** كرت باقة سيارة + رقم — متاح لكل السيارات مع أسهم للتنقّل */
export function CarPlateBundleCard({
  bundle,
  isEn,
}: {
  bundle: CarPlateBundleInfo;
  isEn: boolean;
}) {
  const plates = bundle.plates;
  const startIndex = useMemo(() => {
    if (!plates.length) return 0;
    const pref = bundle.preferredPlateId
      ? plates.findIndex((p) => p.id === bundle.preferredPlateId)
      : -1;
    return pref >= 0 ? pref : 0;
  }, [plates, bundle.preferredPlateId]);

  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    setIndex(startIndex);
  }, [startIndex, bundle.carId]);

  if (!plates.length || !(bundle.carPrice > 0)) return null;

  const safeIndex = ((index % plates.length) + plates.length) % plates.length;
  const plate = plates[safeIndex]!;
  const [code, digits] = plate.number.includes('-')
    ? plate.number.split('-')
    : [plate.number, ''];

  const save = discountAmount(plate);
  const total = bundlePrice(bundle.carPrice, plate);

  const depositAmount = Math.min(
    250,
    Math.max(DEMO_PAY.deposit.amount + 50, Math.round(total * 0.01)),
  );

  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    isEn
      ? `Hello, I'm interested in the bundle: ${bundle.carTitle} + plate ${plate.number} for ${total} ${bundle.currency}`
      : `مرحبا، مهتم بباقة: ${bundle.carTitle} + رقم ${plate.number} بسعر ${total} ${bundle.currency}`,
  )}`;

  function prev() {
    setIndex((i) => (i - 1 + plates.length) % plates.length);
  }
  function next() {
    setIndex((i) => (i + 1) % plates.length);
  }

  const discountLabel =
    plate.discountType === 'percent'
      ? `${plate.discountValue}%`
      : `${plate.discountValue} ${bundle.currency}`;

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-accent/35 bg-gradient-to-br from-accent/10 via-surface to-surface-soft p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
          <Package className="h-3.5 w-3.5" />
          {isEn ? 'Car + Plate bundle' : 'باقة سيارة + رقم'}
        </span>
        {save > 0 && (
          <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
            {isEn ? 'Save' : 'وفّر'}{' '}
            <Money amount={save} baseCurrency={bundle.currency} />
            <span className="ms-1 opacity-80">({discountLabel})</span>
          </span>
        )}
        <span className="ms-auto text-[11px] font-medium text-foreground/45">
          {safeIndex + 1} / {plates.length}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {isEn
              ? 'Choose a special plate and buy it with the car at one package price'
              : 'اختر رقماً مميزاً واشترِه مع السيارة بسعر حزمة واحد'}
          </p>
          <div className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-3 text-foreground/60">
              <span>{isEn ? 'Car alone' : 'السيارة لوحدها'}</span>
              <span className="font-semibold text-foreground/80 line-through decoration-foreground/30">
                <Money amount={bundle.carPrice} baseCurrency={bundle.currency} />
              </span>
            </div>
            <div className="flex justify-between gap-3 text-foreground/60">
              <span>{isEn ? 'Plate alone' : 'الرقم لوحده'}</span>
              <span className="font-semibold text-foreground/80 line-through decoration-foreground/30">
                <Money amount={plate.price} baseCurrency={bundle.currency} />
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-accent/20 pt-2 text-foreground">
              <span className="font-bold">{isEn ? 'Bundle price' : 'سعر الباقة'}</span>
              <span className="text-lg font-black text-attention">
                <Money amount={total} baseCurrency={bundle.currency} />
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={prev}
                aria-label={isEn ? 'Previous plate' : 'الرقم السابق'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/40 bg-surface text-accent transition hover:border-accent hover:bg-accent/10"
              >
                <ChevronUp className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={isEn ? 'Next plate' : 'الرقم التالي'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/40 bg-surface text-accent transition hover:border-accent hover:bg-accent/10"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
            <div className="w-[168px]">
              <JordanPlate code={code || '12'} digits={digits || '0000'} />
            </div>
          </div>
          <p className="text-xs font-bold text-foreground" dir="ltr">
            {plate.number}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <PayLink
          isEn={isEn}
          href={payHref({
            kind: 'bundle',
            ref: `${bundle.carId}:${plate.id}`,
            amount: depositAmount,
            label: `${bundle.carTitle} + ${plate.number}`,
          })}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black transition hover:opacity-90 sm:flex-none"
        >
          <CreditCard className="h-4 w-4" />
          {isEn ? 'Reserve bundle' : 'احجز الباقة'}
        </PayLink>
        <Link
          href="/plates"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-accent/40 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
        >
          {isEn ? 'All plates' : 'كل الأرقام'}
        </Link>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-accent/40 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
        >
          <MessageCircle className="h-4 w-4" />
          {isEn ? 'WhatsApp' : 'واتساب'}
        </a>
      </div>
      {ONLINE_PAYMENTS_ENABLED && (
        <p className="mt-2 text-[11px] text-foreground/45">
          {isEn
            ? `Deposit ${depositAmount} ${bundle.currency} holds the car and the plate together.`
            : `عربون ${depositAmount} ${bundle.currency} يحجز السيارة والرقم معاً.`}
        </p>
      )}
    </section>
  );
}
