'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useLocaleSwitch } from '@/components/app-providers';
import { useCurrency } from '@/components/currency-provider';
import { CURRENCY_META, DISPLAY_CURRENCIES, type DisplayCurrency } from '@/lib/currency';
import type { Locale } from '@/i18n/config';

export function LocaleCurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('prefs');
  const locale = useLocale() as Locale;
  const { isPending, switchLocale } = useLocaleSwitch();
  const { currency, setCurrency } = useCurrency();

  function onLocale(next: Locale) {
    if (next === locale || isPending) return;
    switchLocale(next);
  }

  function switchCurrency(next: DisplayCurrency) {
    if (next === currency) return;
    setCurrency(next);
  }

  const btn =
    'rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide transition disabled:opacity-50 sm:text-xs';
  const on = 'border-accent/70 bg-accent/20 text-accent shadow-[0_0_16px_-6px_rgba(61,231,255,0.7)]';
  const off =
    'border-accent/20 bg-black/15 text-foreground/70 hover:border-accent/45 hover:text-accent';

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'gap-3'}`}
      role="group"
      aria-label={t('aria')}
    >
      <div className="flex items-center gap-1" role="group" aria-label={t('language')}>
        {!compact && (
          <span className="hidden text-[10px] font-semibold uppercase tracking-wide text-foreground/45 sm:inline">
            {t('language')}
          </span>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={() => onLocale('ar')}
          className={`${btn} ${locale === 'ar' ? on : off}`}
          aria-pressed={locale === 'ar'}
        >
          عربي
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onLocale('en')}
          className={`${btn} ${locale === 'en' ? on : off}`}
          aria-pressed={locale === 'en'}
        >
          EN
        </button>
      </div>

      <span className="hidden h-4 w-px bg-accent/20 sm:block" aria-hidden />

      <div className="flex items-center gap-1" role="group" aria-label={t('currency')}>
        {!compact && (
          <span className="hidden text-[10px] font-semibold uppercase tracking-wide text-foreground/45 sm:inline">
            {t('currency')}
          </span>
        )}
        {DISPLAY_CURRENCIES.map((code) => {
          const meta = CURRENCY_META[code];
          const label = locale === 'en' ? meta.labelEn : meta.labelAr;
          return (
            <button
              key={code}
              type="button"
              onClick={() => switchCurrency(code)}
              className={`${btn} ${currency === code ? on : off}`}
              aria-pressed={currency === code}
              title={label}
            >
              {code === 'JOD' ? (locale === 'en' ? 'JOD' : 'د.أ') : 'USD'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
