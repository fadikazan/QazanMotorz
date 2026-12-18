'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { CheckCircle2, Send } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { createCustomer, createLead } from '@/lib/api';

/** «اعرض سيارتك»: نموذج قصير يصل للإدارة كعميل + فرصة متابعة */
export default function SellPage() {
  const isEn = useLocale() === 'en';
  const [form, setForm] = useState({
    make: '',
    model: '',
    year: '',
    mileage: '',
    askingPrice: '',
    fullName: '',
    phone: '',
    notes: '',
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
    const summary = [
      `عرض سيارة للبيع: ${form.make} ${form.model} ${form.year}`,
      `الممشى: ${form.mileage} كم`,
      form.askingPrice && `السعر المطلوب: ${form.askingPrice} دينار`,
      form.notes.trim() && `ملاحظات: ${form.notes.trim()}`,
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
        requestType: 'sell',
        customerId: customer.id,
        source: 'website',
        interestLevel: 'hot',
        interestNote: summary,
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
            {isEn ? 'Received!' : 'وصلنا طلبك'}
          </h1>
          <p className="mt-2 text-foreground/75">
            {isEn ? 'We’ll get back to you within one business day.' : 'بنرد عليك خلال يوم عمل.'}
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

  return (
    <div className="px-4 py-10 sm:py-14">
      <form
        onSubmit={handleSubmit}
        className="glass-shade mx-auto max-w-lg space-y-4 rounded-3xl border border-accent/25 p-6 sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">{isEn ? 'Sell your car' : 'اعرض سيارتك'}</h1>
          <p className="mt-1 text-sm text-foreground/65">
            {isEn
              ? 'A few details and we’ll get back to you within one business day.'
              : 'معلومات بسيطة، وبنرد عليك خلال يوم عمل.'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>
            {label('الماركة', 'Make')}
            <input required className={field} value={form.make} onChange={(e) => set({ make: e.target.value })} />
          </label>
          <label>
            {label('الموديل', 'Model')}
            <input required className={field} value={form.model} onChange={(e) => set({ model: e.target.value })} />
          </label>
          <label>
            {label('السنة', 'Year')}
            <input required inputMode="numeric" maxLength={4} className={field} value={form.year} onChange={(e) => set({ year: num(e.target.value) })} />
          </label>
          <label>
            {label('الممشى (كم)', 'Mileage (km)')}
            <input required inputMode="numeric" className={field} value={form.mileage} onChange={(e) => set({ mileage: num(e.target.value) })} />
          </label>
        </div>
        <label className="block">
          {label('السعر المطلوب (دينار)', 'Asking price (JOD)', false)}
          <input inputMode="numeric" className={field} value={form.askingPrice} onChange={(e) => set({ askingPrice: num(e.target.value) })} />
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
        <label className="block">
          {label('ملاحظات', 'Notes', false)}
          <textarea className={`${field} min-h-[80px]`} value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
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
          <Send className="h-4 w-4" />
          {sending ? (isEn ? 'Sending…' : 'جاري الإرسال…') : isEn ? 'Send' : 'أرسل'}
        </button>
        <p className="text-center text-xs text-foreground/55">
          {isEn ? 'Want an instant estimate with photos? ' : 'بدك تقييم فوري مع الصور؟ '}
          <Link href="/valuation" className="font-semibold text-accent underline">
            {isEn ? 'Car valuation' : 'قيّم سيارتك'}
          </Link>
        </p>
      </form>
    </div>
  );
}
