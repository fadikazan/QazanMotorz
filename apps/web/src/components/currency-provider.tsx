'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CURRENCY_STORAGE_KEY,
  convertAmount,
  formatDisplayMoney,
  isDisplayCurrency,
  type DisplayCurrency,
} from '@/lib/currency';

type CurrencyContextValue = {
  currency: DisplayCurrency;
  setCurrency: (c: DisplayCurrency) => void;
  /** تنسيق مبلغ مخزّن بعملة الأساس (افتراضي JOD) */
  format: (amount: number, baseCurrency?: string) => string;
  /** قيمة محوّلة لعملة العرض */
  convert: (amount: number, baseCurrency?: string) => number;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  children,
}: {
  children: ReactNode;
  /** مُبقى للتوافق مع الاستدعاءات الحالية */
  locale?: string;
}) {
  const [currency, setCurrencyState] = useState<DisplayCurrency>('JOD');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (isDisplayCurrency(raw)) setCurrencyState(raw);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  const setCurrency = useCallback((c: DisplayCurrency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    const active = hydrated ? currency : 'JOD';
    return {
      currency: active,
      setCurrency,
      convert: (amount, base = 'JOD') => convertAmount(amount, base, active),
      format: (amount, base = 'JOD') =>
        formatDisplayMoney(convertAmount(amount, base, active), active),
    };
  }, [currency, hydrated, setCurrency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return ctx;
}
