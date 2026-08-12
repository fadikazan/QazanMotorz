'use client';

import { useLocale } from 'next-intl';

/** ختم «مباع» — خط أبيض كبير مائل على الصورة */
export function SoldBadge({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const isEn = locale === 'en';

  return (
    <span
      className={`sold-badge-color pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden ${className}`}
      role="status"
      aria-label={isEn ? 'Sold' : 'مباع'}
    >
      <span
        className={`sold-stamp-text select-none font-black uppercase tracking-[0.12em] text-white ${
          compact
            ? 'text-lg sm:text-xl'
            : 'text-4xl sm:text-5xl md:text-6xl'
        }`}
      >
        {isEn ? 'Sold' : 'مباع'}
      </span>
    </span>
  );
}

/** شارة «محجوزة» على صورة البطاقة */
export function ReservedBadge({ className = '' }: { className?: string }) {
  const locale = useLocale();
  const isEn = locale === 'en';

  return (
    <span
      className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center ${className}`}
      role="status"
      aria-label={isEn ? 'Reserved' : 'محجوزة'}
    >
      <span className="select-none rounded-full border-2 border-amber-300 bg-amber-500/90 px-4 py-2 text-sm font-black uppercase tracking-wider text-white shadow-lg sm:text-base">
        {isEn ? 'Reserved' : 'محجوزة'}
      </span>
    </span>
  );
}

/** غلاف يحوّل واجهة السيارة المباعة إلى رمادي مع إبقاء الشارة فوق الصورة */
export function SoldUiShell({
  sold,
  children,
  className = '',
}: {
  sold?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  if (!sold) return <div className={className}>{children}</div>;
  return (
    <div className={`car-sold-ui relative ${className}`}>
      <div className="car-sold-desaturate">{children}</div>
    </div>
  );
}
