'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { Download, Loader2 } from 'lucide-react';
import type { CarPdfSource } from '@/lib/car-catalog-pdf';
import { downloadCarCatalogPdf } from '@/lib/car-catalog-pdf';
import { useCurrency } from '@/components/currency-provider';

export function CarCatalogPdfButton({
  car,
  className = '',
}: {
  car: CarPdfSource;
  className?: string;
}) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const { currency } = useCurrency();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setError('');
    setBusy(true);
    try {
      await downloadCarCatalogPdf(car, isEn, { displayCurrency: currency });
    } catch {
      setError(isEn ? 'Could not generate PDF. Try again.' : 'تعذّر إنشاء ملف PDF. حاول مجدداً.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black transition hover:opacity-90 disabled:opacity-60 sm:w-auto"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {busy
          ? isEn
            ? 'Preparing PDF…'
            : 'جاري تجهيز PDF…'
          : isEn
            ? 'Download quote PDF'
            : 'تحميل عرض سعر PDF'}
      </button>
      {error && <p className="mt-2 text-xs text-foreground/70">{error}</p>}
    </div>
  );
}
