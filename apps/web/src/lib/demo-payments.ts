/**
 * دفع تجريبي موحّد — عربون سيارة / عمولة عرض سعر / حجز رقم مميز.
 * لاحقاً يُستبدل ببوابة حقيقية (HyperPay / Stripe / …) دون حفظ بيانات البطاقة.
 */

/** لا توجد بوابة دفع حقيقية بعد — أزرار الدفع معطّلة حتى الربط */
export const ONLINE_PAYMENTS_ENABLED = false;

export type DemoPayKind = 'deposit' | 'commission' | 'plate' | 'bundle';

export const DEMO_PAY = {
  demoMode: true,
  currency: 'JOD',
  currencyAr: 'د.ا',
  /** عربون حجز سيارة */
  deposit: { amount: 100 },
  /** عمولة إصدار عرض سعر بنكي */
  commission: { amount: 20 },
  /** عربون حجز رقم مميز (إن لم يُمرَّر سعر اللوحة) */
  plateReserve: { amount: 50 },
  /** عربون حجز باقة سيارة + رقم */
  bundleReserve: { amount: 150 },
} as const;

export type DemoPaymentRecord = {
  id: string;
  kind: DemoPayKind;
  paidAt: string;
  amount: number;
  currency: string;
  customerName: string;
  phone: string;
  /** مرجع العنصر: slug سيارة / id لوحة / bankId+slug */
  ref: string;
  label: string;
  cardLast4: string;
  brand: 'visa' | 'mastercard' | 'other';
};

const STORAGE_KEY = 'qazan-demo-payments';

export function loadDemoPayments(): DemoPaymentRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as DemoPaymentRecord[];
  } catch {
    return [];
  }
}

export function saveDemoPayment(rec: DemoPaymentRecord) {
  const list = loadDemoPayments();
  list.unshift(rec);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 100)));
}

export function getDemoPayment(id: string): DemoPaymentRecord | undefined {
  return loadDemoPayments().find((p) => p.id === id);
}

export function makePaymentId(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PAY-${stamp}-${rand}`;
}

export function detectCardBrand(num: string): DemoPaymentRecord['brand'] {
  const n = num.replace(/\D/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'mastercard';
  return 'other';
}

/** تحقق Luhn لرقم البطاقة */
export function isValidCardNumber(num: string): boolean {
  const n = num.replace(/\D/g, '');
  if (n.length < 13 || n.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = Number(n[i]);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function formatCardNumber(raw: string): string {
  const n = raw.replace(/\D/g, '').slice(0, 19);
  return n.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

export function formatMoneyJod(amount: number, isEn = false): string {
  const n = amount.toLocaleString('en-US');
  return isEn ? `${n} JOD` : `${n} د.ا`;
}

/** مبلغ عربون الرقم: 10% من السعر بحد أدنى 50 وحد أقصى 200 (تجريبي) */
export function plateReserveAmount(platePrice: number): number {
  const pct = Math.round(platePrice * 0.1);
  return Math.min(200, Math.max(50, pct));
}

export function payHref(opts: {
  kind: DemoPayKind;
  ref: string;
  amount?: number;
  label?: string;
}): string {
  const params = new URLSearchParams();
  params.set('kind', opts.kind);
  params.set('ref', opts.ref);
  if (opts.amount != null) params.set('amount', String(opts.amount));
  if (opts.label) params.set('label', opts.label);
  return `/pay?${params.toString()}`;
}
