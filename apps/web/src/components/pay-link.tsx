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
  // أزرار الدفع مخفية حتى تفعيل الدفع الإلكتروني
  if (!ONLINE_PAYMENTS_ENABLED) return null;
  return (
    <Link href={href} className={className} title={isEn ? 'Pay online' : 'ادفع إلكترونياً'}>
      {children}
    </Link>
  );
}
