'use client';

import { ChevronLeft } from 'lucide-react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';

/** سهم رجوع بأسلوب iPhone — يظهر في كل الصفحات عدا الرئيسية */
export function BackChevron() {
  const pathname = usePathname();
  const router = useRouter();
  const isEn = useLocale() === 'en';
  if (pathname === '/') return null;

  const goBack = () => {
    const cameFromSite = document.referrer.startsWith(window.location.origin);
    if (cameFromSite && window.history.length > 1) {
      router.back();
      return;
    }
    const parent = pathname.replace(/\/[^/]+\/?$/, '') || '/';
    router.push(parent);
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label={isEn ? 'Back' : 'رجوع'}
      className="header-button inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent transition active:opacity-50"
    >
      <ChevronLeft className="h-6 w-6 rtl:rotate-180" strokeWidth={2.5} />
    </button>
  );
}
