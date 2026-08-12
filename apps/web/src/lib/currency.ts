/** عملات العرض — الأسعار الأساسية في البيانات بالدينار الأردني (JOD) */

export type DisplayCurrency = 'JOD' | 'USD';

export const DISPLAY_CURRENCIES: DisplayCurrency[] = ['JOD', 'USD'];

export const CURRENCY_META: Record<
  DisplayCurrency,
  { code: DisplayCurrency; labelAr: string; labelEn: string; symbol: string }
> = {
  JOD: { code: 'JOD', labelAr: 'دينار', labelEn: 'JOD', symbol: 'د.أ' },
  USD: { code: 'USD', labelAr: 'دولار', labelEn: 'USD', symbol: '$' },
};

/**
 * سعر تقريبي للعرض فقط (الدينار مربوط تقريباً بالدولار).
 * 1 JOD ≈ 1.41 USD
 */
export const JOD_TO_USD = 1.41;

export const CURRENCY_STORAGE_KEY = 'qazan-display-currency';

export function isDisplayCurrency(v: unknown): v is DisplayCurrency {
  return v === 'JOD' || v === 'USD';
}

/** حوّل مبلغاً من عملة الأساس (عادة JOD) إلى عملة العرض */
export function convertFromJod(amountJod: number, to: DisplayCurrency): number {
  if (to === 'JOD') return amountJod;
  return Math.round(amountJod * JOD_TO_USD);
}

/** حوّل من عملة مخزّنة إلى JOD ثم إلى عملة العرض */
export function convertAmount(
  amount: number,
  from: string,
  to: DisplayCurrency,
): number {
  const base = from.toUpperCase() === 'USD' ? amount / JOD_TO_USD : amount;
  return convertFromJod(base, to);
}

export function formatDisplayMoney(amount: number, currency: DisplayCurrency): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
      numberingSystem: 'latn',
    }).format(amount);
  } catch {
    return `${amount.toLocaleString('en-US')} ${currency}`;
  }
}
