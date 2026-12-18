import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** أرقام لاتينية دائماً (0-9) — حتى مع واجهة عربية */
export const LATN_LOCALE = 'en-US';

export function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat(LATN_LOCALE, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
    numberingSystem: 'latn',
  }).format(amount);
}

/** الممشى يظهر دائماً على الكرت والصفحة */
export function formatMileage(km: number, isEn: boolean) {
  return `${formatNumber(Math.max(0, km))} ${isEn ? 'km' : 'كم'}`;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat(LATN_LOCALE, {
    numberingSystem: 'latn',
  }).format(n);
}

/** تاريخ/وقت بأرقام لاتينية */
export function formatDateTimeLatn(
  d: Date = new Date(),
  opts?: Intl.DateTimeFormatOptions,
) {
  return d.toLocaleString(LATN_LOCALE, {
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...opts,
  });
}

export function formatDateLatn(
  d: Date = new Date(),
  opts?: Intl.DateTimeFormatOptions,
) {
  return d.toLocaleDateString(LATN_LOCALE, {
    numberingSystem: 'latn',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...opts,
  });
}
