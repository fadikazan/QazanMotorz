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
import { usePathname, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/config';
import { CurrencyProvider } from '@/components/currency-provider';

type LocaleContextValue = {
  locale: Locale;
  isPending: boolean;
  switchLocale: (next: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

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
  const router = useRouter();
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

  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;

      // تحديث فوري للنصوص والاتجاه بدون رفرش كامل
      setLocale(next);
      setMessages(messagesByLocale[next]);
      applyDocumentLocale(next);

      startTransition(() => {
        router.replace(pathname, { locale: next, scroll: false });
      });
    },
    [locale, messagesByLocale, pathname, router],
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
