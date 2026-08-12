/**
 * توافق خلفي لعمولة عرض السعر — يعتمد على الدفع التجريبي الموحّد.
 */
import {
  DEMO_PAY,
  detectCardBrand,
  formatCardNumber,
  getDemoPayment,
  isValidCardNumber,
  loadDemoPayments,
  makePaymentId,
  saveDemoPayment,
  type DemoPaymentRecord,
} from '@/lib/demo-payments';

export const QUOTE_COMMISSION = {
  amount: DEMO_PAY.commission.amount,
  currency: DEMO_PAY.currency,
  currencyAr: DEMO_PAY.currencyAr,
  demoMode: DEMO_PAY.demoMode,
} as const;

export type QuotePaymentRecord = {
  id: string;
  paidAt: string;
  amount: number;
  currency: string;
  customerName: string;
  phone: string;
  bankId: string;
  carSlug: string;
  cardLast4: string;
  brand: 'visa' | 'mastercard' | 'other';
};

function toQuote(rec: DemoPaymentRecord): QuotePaymentRecord | null {
  if (rec.kind !== 'commission') return null;
  const [bankId = '', carSlug = ''] = rec.ref.split('|');
  return {
    id: rec.id,
    paidAt: rec.paidAt,
    amount: rec.amount,
    currency: rec.currency,
    customerName: rec.customerName,
    phone: rec.phone,
    bankId,
    carSlug,
    cardLast4: rec.cardLast4,
    brand: rec.brand,
  };
}

export function loadQuotePayments(): QuotePaymentRecord[] {
  return loadDemoPayments()
    .map(toQuote)
    .filter((x): x is QuotePaymentRecord => Boolean(x));
}

export function saveQuotePayment(rec: QuotePaymentRecord) {
  saveDemoPayment({
    id: rec.id,
    kind: 'commission',
    paidAt: rec.paidAt,
    amount: rec.amount,
    currency: rec.currency,
    customerName: rec.customerName,
    phone: rec.phone,
    ref: `${rec.bankId}|${rec.carSlug}`,
    label: 'عمولة عرض سعر',
    cardLast4: rec.cardLast4,
    brand: rec.brand,
  });
}

export function getQuotePayment(id: string): QuotePaymentRecord | undefined {
  const rec = getDemoPayment(id);
  return rec ? toQuote(rec) ?? undefined : undefined;
}

export { makePaymentId, detectCardBrand, isValidCardNumber, formatCardNumber };
