'use client';

import { ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';

/** شارات طرق الدفع — مخفية حتى تفعيل بوابة الدفع */
export function PaymentMethodsBadges({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  if (!ONLINE_PAYMENTS_ENABLED) return null;
  const box = compact
    ? 'flex h-8 items-center justify-center rounded-md bg-white px-2.5'
    : 'flex h-10 items-center justify-center rounded-lg bg-white px-3.5';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} dir="ltr" aria-label="Payment methods">
      <span className={box} title="Visa">
        <span
          className="font-black italic tracking-tight"
          style={{ color: '#1A1F71', fontSize: compact ? 13 : 15, fontFamily: 'Arial, sans-serif' }}
        >
          VISA
        </span>
      </span>
      <span className={box} title="Mastercard">
        <span className="relative inline-flex h-5 w-8 items-center justify-center">
          <span className="absolute start-0 h-4 w-4 rounded-full bg-[#EB001B]" />
          <span className="absolute end-0 h-4 w-4 rounded-full bg-[#F79E1B] opacity-90" />
        </span>
      </span>
      <span className={box} title="Apple Pay">
        <span
          className="inline-flex items-center gap-0.5 font-semibold tracking-tight text-black"
          style={{ fontSize: compact ? 12 : 14, fontFamily: 'system-ui, -apple-system, sans-serif' }}
        >
          <span aria-hidden style={{ fontSize: compact ? 14 : 16 }}>
            {"\uF8FF"}
          </span>
          Pay
        </span>
      </span>
    </div>
  );
}
