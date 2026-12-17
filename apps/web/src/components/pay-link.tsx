import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';

export function PayLink({
  href,
  className,
  isEn,
  children,
}: {
  href: string;
  className: string;
  isEn: boolean;
  children: ReactNode;
}) {
  if (ONLINE_PAYMENTS_ENABLED) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <span
      aria-disabled="true"
      title={isEn ? 'Online payment coming soon' : 'الدفع الإلكتروني قريباً'}
      className={`${className} pointer-events-none cursor-not-allowed opacity-45`}
    >
      {children}
      <span className="text-[10px] font-semibold opacity-80">{isEn ? '(soon)' : '(قريباً)'}</span>
    </span>
  );
}
