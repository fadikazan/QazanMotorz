'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BellRing, CheckCircle2, ShoppingCart, X } from 'lucide-react';
import { createCustomer, createLead, subscribePriceAlert } from '@/lib/api';
import { isValidPhone, phoneErrorMessage } from '@/lib/phone';

const field =
  'w-full rounded-xl border border-accent/25 bg-[#07121a] px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';

/** «قدّم طلب شراء»: الاسم، الهاتف، كاش أو تمويل — يصل للإدارة كفرصة حارة مربوطة بالسيارة */
export function PurchaseRequestButton({
  carId,
  carTitle,
  isEn,
  financeAvailable,
}: {
  carId: string;
  carTitle: string;
  isEn: boolean;
  financeAvailable: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', payment: 'cash' as 'cash' | 'finance' });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setError(phoneErrorMessage(isEn));
      return;
    }
    setSending(true);
    setError('');
    const note = `طلب شراء: ${carTitle} — ${form.payment === 'finance' ? 'تمويل' : 'كاش'}`;
    try {
      const customer = await createCustomer({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        source: 'website',
        notes: note,
      });
      await createLead({
        requestType: 'purchase',
        customerId: customer.id,
        carId,
        source: 'website',
        interestLevel: 'hot',
        interestNote: note,
        nextFollowupAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      setDone(true);
    } catch {
      setError(isEn ? 'Could not send. Try again or contact us on WhatsApp.' : 'تعذّر الإرسال. حاول مجدداً أو تواصل معنا عبر واتساب.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-attention bg-attention py-3 text-sm font-bold text-white transition hover:brightness-110"
      >
        <ShoppingCart className="h-4 w-4" />
        {isEn ? 'Request to buy' : 'قدّم طلب شراء'}
      </button>
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-t-3xl border border-accent/30 bg-[#07121a] p-6 sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {isEn ? 'Request to buy' : 'طلب شراء'}
                  </h2>
                  <p className="text-sm text-foreground/60">{carTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={isEn ? 'Close' : 'إغلاق'}
                  className="rounded-lg p-1.5 text-foreground/60 hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {done ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
                  <p className="mt-3 font-bold text-foreground">{isEn ? 'Request received' : 'وصلنا طلبك'}</p>
                  <p className="mt-1 text-sm text-foreground/70">
                    {isEn ? 'We’ll call you within one business day.' : 'بنتواصل معك خلال يوم عمل.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-3">
                  <input
                    required
                    autoComplete="name"
                    placeholder={isEn ? 'Name' : 'الاسم'}
                    className={field}
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                  <input
                    required
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    placeholder="07XXXXXXXX"
                    className={field}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {(['cash', 'finance'] as const)
                      .filter((p) => p === 'cash' || financeAvailable)
                      .map((p) => (
                        <label
                          key={p}
                          className={`flex cursor-pointer items-center justify-center rounded-xl border py-2.5 text-sm font-bold ${
                            form.payment === p
                              ? 'border-accent bg-accent/15 text-accent'
                              : 'border-accent/25 text-foreground/70'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            className="sr-only"
                            checked={form.payment === p}
                            onChange={() => setForm({ ...form, payment: p })}
                          />
                          {p === 'cash' ? (isEn ? 'Cash' : 'كاش') : isEn ? 'Financing' : 'تمويل'}
                        </label>
                      ))}
                  </div>
                  {error && <p className="text-sm text-rose-300">{error}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full rounded-xl bg-attention py-3 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {sending ? (isEn ? 'Sending…' : 'جاري الإرسال…') : isEn ? 'Send request' : 'أرسل الطلب'}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** بعد حفظ السيارة: رقم اختياري لتنبيه الإدارة إذا نزل السعر */
export function PriceAlertPrompt({
  carId,
  isEn,
  collapsed = false,
}: {
  carId: string;
  isEn: boolean;
  collapsed?: boolean;
}) {
  const [open, setOpen] = useState(!collapsed);
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidPhone(phone)) {
      setError(phoneErrorMessage(isEn));
      return;
    }
    setState('sending');
    setError('');
    try {
      await subscribePriceAlert(carId, { phone: phone.trim() });
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <p className="mt-3 flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">
        <CheckCircle2 className="h-4 w-4" />
        {isEn ? 'We’ll let you know if the price drops.' : 'بنبلغك إذا نزل السعر.'}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-attention hover:underline"
      >
        <BellRing className="h-3.5 w-3.5" />
        {isEn ? 'Alert me if the price drops' : 'نبّهني إذا نزل السعر'}
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-3 rounded-xl border border-attention/40 bg-attention/10 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <BellRing className="h-4 w-4 text-attention" />
        {isEn ? 'Alert me if the price drops' : 'نبلغك إذا نزل السعر؟'}
      </p>
      <div className="flex gap-2">
        <input
          required
          type="tel"
          dir="ltr"
          placeholder="07XXXXXXXX"
          className={field}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button
          type="submit"
          disabled={state === 'sending'}
          className="shrink-0 rounded-xl bg-attention px-4 text-sm font-bold text-white disabled:opacity-60"
        >
          {isEn ? 'Notify me' : 'نبّهني'}
        </button>
      </div>
      {(error || state === 'error') && (
        <p className="mt-2 text-xs text-rose-300">
          {error || (isEn ? 'Could not save. Try again.' : 'تعذّر الحفظ. حاول مجدداً.')}
        </p>
      )}
    </form>
  );
}
