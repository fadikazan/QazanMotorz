'use client';

import { useLocale } from 'next-intl';

const TEXT_AR = 'هذه المركبة غير مخصصة للسوق الأردني · ';
const TEXT_EN = 'This vehicle is not designated for the Jordanian market · ';

type Props = {
  /** شريط مضغوط لبطاقات القائمة */
  compact?: boolean;
  className?: string;
};

/** شريط تنبيه متحرك بلون الثيم — للسيارات غير المخصصة للسوق الأردني */
export function MarketAlertTicker({ compact = false, className = '' }: Props) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const line = isEn ? TEXT_EN : TEXT_AR;
  const loop = `${line}${line}${line}`;

  return (
    <div
      className={`market-alert-ticker overflow-hidden bg-accent text-black ${compact ? 'py-1' : 'py-1.5'} ${className}`}
      role="status"
      aria-live="polite"
      aria-label={isEn ? 'Market restriction alert' : 'تنبيه قيود السوق'}
    >
      <div className="overflow-hidden px-2">
        <div
          className={`market-alert-marquee inline-block whitespace-nowrap font-bold ${
            compact ? 'text-[10px]' : 'text-xs sm:text-sm'
          }`}
        >
          {loop}
        </div>
      </div>
    </div>
  );
}
