'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { CheckCircle2, Search } from 'lucide-react';
import { createCustomer, createLead } from '@/lib/api';

/** «ندوّر لك على سيارتك»: طلب بحث يصل للإدارة كفرصة حارة مع تنبيه */
export default function FindCarPage() {
  const isEn = useLocale() === 'en';
  const [form, setForm] = useState({
    make: '',
    model: '',
    yearFrom: '',
    yearTo: '',
    budget: '',
    fullName: '',
    phone: '',
  });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const num = (v: string) => v.replace(/[^\d]/g, '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(false);
    const years = [form.yearFrom, form.yearTo].filter(Boolean).join('–');
    const summary = [
      `ندوّر لك: ${form.make} ${form.model}`.trim(),
      years && `السنوات: ${years}`,
      form.budget && `الميزانية: ${form.budget} دينار`,
    ]
      .filter(Boolean)
      .join(' · ');
    try {
      const customer = await createCustomer({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        source: 'website',
        notes: summary,
      });
      await createLead({
        requestType: 'find_car',
        customerId: customer.id,
        source: 'website',
        interestLevel: 'hot',
        interestNote: summary,
        expectedValue: form.budget ? Number(form.budget) : undefined,
        nextFollowupAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      setDone(true);
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="px-4 py-14">
        <div className="glass-shade mx-auto max-w-md rounded-3xl border border-accent/25 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            {isEn ? 'We’re on it!' : 'وصلنا طلبك'}
          </h1>
          <p className="mt-2 text-foreground/75">
            {isEn
              ? 'Our team will search for your car and call you within one business day.'
              : 'فريقنا بدوّر لك على السيارة وبنتواصل معك خلال يوم عمل.'}
          </p>
        </div>
      </div>
    );
  }

  const field =
    'w-full rounded-xl border border-accent/25 bg-[#07121a] px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';
  const label = (ar: string, en: string, required = true) => (
    <span className="mb-1 block text-xs font-semibold text-foreground/70">
      {isEn ? en : ar}
      {required && <span className="text-accent"> *</span>}
    </span>
  );
  const year = (key: 'yearFrom' | 'yearTo') => (
    <input
      inputMode="numeric"
      maxLength={4}
      className={field}
      value={form[key]}
      onChange={(e) => set({ [key]: num(e.target.value) })}
    />
  );

  return (
    <div className="px-4 py-10 sm:py-14">
      <form
        onSubmit={handleSubmit}
        className="glass-shade mx-auto max-w-lg space-y-4 rounded-3xl border border-accent/25 p-6 sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEn ? 'We’ll find your car' : 'ندوّر لك على سيارتك'}
          </h1>
          <p className="mt-1 text-sm text-foreground/65">
            {isEn
              ? 'Didn’t find it in our showroom? Tell us what you want and we’ll search for you.'
              : 'ما لقيتها عنا؟ قلنا شو بدك واحنا بندوّر لك.'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>
            {label('الماركة', 'Make')}
            <input required className={field} value={form.make} onChange={(e) => set({ make: e.target.value })} />
          </label>
          <label>
            {label('الموديل', 'Model', false)}
            <input className={field} value={form.model} onChange={(e) => set({ model: e.target.value })} />
          </label>
          <label>
            {label('السنة من', 'Year from', false)}
            {year('yearFrom')}
          </label>
          <label>
            {label('إلى', 'To', false)}
            {year('yearTo')}
          </label>
        </div>
        <label className="block">
          {label('الميزانية (دينار)', 'Budget (JOD)', false)}
          <input inputMode="numeric" className={field} value={form.budget} onChange={(e) => set({ budget: num(e.target.value) })} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            {label('الاسم', 'Name')}
            <input required autoComplete="name" className={field} value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} />
          </label>
          <label>
            {label('الهاتف', 'Phone')}
            <input required type="tel" dir="ltr" autoComplete="tel" placeholder="07XXXXXXXX" className={field} value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
          </label>
        </div>
        {error && (
          <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {isEn ? 'Could not send. Try again or contact us on WhatsApp.' : 'تعذّر الإرسال. حاول مجدداً أو تواصل معنا عبر واتساب.'}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-attention bg-attention py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {sending ? (isEn ? 'Sending…' : 'جاري الإرسال…') : isEn ? 'Find it for me' : 'دوّر لي'}
        </button>
      </form>
    </div>
  );
}
