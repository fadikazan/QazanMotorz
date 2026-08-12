'use client';

import { Link } from '@/i18n/navigation';
import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Megaphone, X } from 'lucide-react';
import { activeTopBanner, type TempAd } from '@/lib/temp-ads';

const STORAGE_KEY = 'qazan-temp-banner-dismissed';

function pick(ad: TempAd, locale: string, ar: keyof TempAd, en: keyof TempAd) {
  return (locale === 'en' ? ad[en] : ad[ar]) as string;
}

export function PromoBanner() {
  const locale = useLocale();
  const ad = activeTopBanner();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!ad) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === ad.id) setVisible(false);
    } catch {
      /* ignore */
    }
  }, [ad]);

  if (!ad || !visible) return null;

  function dismiss() {
    try {
      sessionStorage.setItem(STORAGE_KEY, ad!.id);
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  return (
    <div className="relative border-b border-accent/10 bg-surface-soft text-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Megaphone className="h-4 w-4 shrink-0" aria-hidden />
          <p className="truncate text-sm font-medium md:text-[15px]">
            <span className="me-2 inline-block rounded border border-accent/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
              {pick(ad, locale, 'badge', 'badgeEn')}
            </span>
            {pick(ad, locale, 'title', 'titleEn')}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={ad.href}
            className="hidden rounded-full border border-foreground px-3 py-1 text-xs font-bold hover:bg-surface sm:inline-block"
          >
            {pick(ad, locale, 'cta', 'ctaEn')}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="rounded p-1 text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
            aria-label={locale === 'en' ? 'Dismiss' : 'إغلاق'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
