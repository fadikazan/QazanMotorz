'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { defaultLocale, type Locale } from '@/i18n/config';
import { CurrencyProvider } from '@/components/currency-provider';

type LocaleContextValue = {
  locale: Locale;
  isPending: boolean;
  switchLocale: (next: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const LOCALE_BUST_PARAM = '_l';

export function useLocaleSwitch() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocaleSwitch must be used within AppProviders');
  return ctx;
}

function applyDocumentLocale(locale: Locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function AppProviders({
  children,
  initialLocale,
  messagesByLocale,
}: {
  children: ReactNode;
  initialLocale: Locale;
  messagesByLocale: Record<Locale, AbstractIntlMessages>;
}) {
  const pathname = usePathname();
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [messages, setMessages] = useState<AbstractIntlMessages>(messagesByLocale[initialLocale]);
  const [isPending, startTransition] = useTransition();

  // مزامنة اللغة والرسائل (يشمل تحديث ملفات الترجمة بعد HMR)
  useEffect(() => {
    setLocale(initialLocale);
    setMessages(messagesByLocale[initialLocale]);
    applyDocumentLocale(initialLocale);
  }, [initialLocale, messagesByLocale]);

  useEffect(() => {
    setMessages(messagesByLocale[locale]);
  }, [locale, messagesByLocale]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(LOCALE_BUST_PARAM)) return;
    url.searchParams.delete(LOCALE_BUST_PARAM);
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }, []);

  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;

      setLocale(next);
      setMessages(messagesByLocale[next]);
      applyDocumentLocale(next);

      // تنقّل كامل: كاش الـ prefetch وتحويلات المتصفح المخزّنة قد تعيد اللغة القديمة
      startTransition(() => {
        const base = next === defaultLocale ? pathname : `/${next}${pathname === '/' ? '' : pathname}`;
        const url = new URL(base, window.location.origin);
        new URLSearchParams(window.location.search).forEach((v, k) => {
          if (k !== LOCALE_BUST_PARAM) url.searchParams.set(k, v);
        });
        url.searchParams.set(LOCALE_BUST_PARAM, String(Date.now()));
        window.location.replace(url.pathname + url.search + window.location.hash);
      });
    },
    [locale, messagesByLocale, pathname],
  );

  const value = useMemo(
    () => ({ locale, isPending, switchLocale }),
    [locale, isPending, switchLocale],
  );

  return (
    <LocaleContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="Asia/Amman">
        <CurrencyProvider locale={locale}>{children}</CurrencyProvider>
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}
