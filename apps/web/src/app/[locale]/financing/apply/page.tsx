'use client';

import { Suspense, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { CheckCircle2, Send } from 'lucide-react';
import { computeBankOffers, mapPartnerToFinanceBank, type FinanceBank } from '@/lib/finance-banks';
import {
  createCustomer,
  createFinancingRequest,
  createLead,
  getCar,
  getFinancingPartners,
  type FinancingPartnerPublic,
} from '@/lib/api';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Bank = FinanceBank & { partnerId: string };

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-foreground/75">
        {label}
        {required && <span className="text-accent"> *</span>}
      </span>
      {children}
    </label>
  );
}

function ApplyForm() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const params = useSearchParams();

  const carId = params.get('carId') ?? '';
  const carSlug = params.get('carSlug') ?? '';
  const [carTitle, setCarTitle] = useState(params.get('carTitle') ?? '');

  useEffect(() => {
    if (carTitle || !UUID.test(carId)) return;
    getCar(carId)
      .then((car) => {
        const title = typeof car.title === 'string' ? car.title : '';
        if (title) setCarTitle(title);
      })
      .catch(() => undefined);
  }, [carId, carTitle]);
  const carValueParam = Number(params.get('carValue')) || 0;
  const preferredBankId = params.get('preferredBank') ?? '';
  const banksParam = params.get('banks') ?? '';

  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankIds, setBankIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    getFinancingPartners()
      .then((rows: FinancingPartnerPublic[]) => {
        if (cancelled) return;
        const list = Array.isArray(rows)
          ? rows.map((r) => ({ ...mapPartnerToFinanceBank(r), partnerId: r.id }))
          : [];
        setBanks(list);
        const fromQuery = banksParam.split(',').filter((id) => list.some((b) => b.id === id));
        if (fromQuery.length) setBankIds(fromQuery);
        else if (preferredBankId && list.some((b) => b.id === preferredBankId)) setBankIds([preferredBankId]);
      })
      .catch(() => {
        if (!cancelled) setBanks([]);
      });
    return () => {
      cancelled = true;
    };
  }, [banksParam, preferredBankId]);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    nationalId: '',
    city: '',
    carValue: carValueParam ? String(carValueParam) : '',
    employer: '',
    jobTitle: '',
    employmentType: '',
    monthlyIncome: '',
    otherIncome: '',
    monthlyObligations: '',
    yearsOfService: '',
    years: params.get('years') ?? '',
    salaryTransfer: false,
    notes: '',
    privacy: false,
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');

  function toggleBank(id: string) {
    setBankIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const carValue = Number(form.carValue);
    const years = Number(form.years);
    const income = Number(form.monthlyIncome);
    if (!(carValue > 0) || !(income > 0) || !years || !form.employmentType) {
      setError(isEn ? 'Please complete the required fields.' : 'يرجى تعبئة الخانات المطلوبة.');
      return;
    }
    if (!bankIds.length) {
      setError(isEn ? 'Select at least one bank.' : 'اختر بنكاً واحداً على الأقل.');
      return;
    }
    if (!form.privacy) {
      setError(isEn ? 'Please accept the privacy policy.' : 'يرجى الموافقة على سياسة الخصوصية.');
      return;
    }

    const chosen = bankIds.map((id) => banks.find((b) => b.id === id)).filter((b): b is Bank => Boolean(b));
    const firstOffer = chosen[0] ? computeBankOffers(chosen[0], carValue, years)[0] : undefined;
    const summary = [
      'طلب تمويل من الموقع',
      `السيارة: ${carTitle || '—'}${carSlug ? ` (${carSlug})` : ''}`,
      `قيمة السيارة: ${carValue} دينار · المدة: ${years} سنة`,
      `البنوك: ${chosen.map((b) => b.nameAr).join('، ')}`,
      `نوع العمل: ${form.employmentType} · جهة العمل: ${form.employer || '—'} · المسمى: ${form.jobTitle || '—'}`,
      `الدخل: ${income} · دخل إضافي: ${form.otherIncome || 0} · التزامات: ${form.monthlyObligations || 0}`,
      `سنوات الخدمة: ${form.yearsOfService || '—'} · تحويل راتب: ${form.salaryTransfer ? 'نعم' : 'لا'}`,
      form.notes.trim() && `ملاحظات العميل: ${form.notes.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmitting(true);
    try {
      const customer = await createCustomer({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        nationalId: form.nationalId.trim() || undefined,
        address: form.city.trim() || undefined,
        source: 'website',
        notes: summary,
      });
      const apiCarId = UUID.test(carId) ? carId : undefined;
      let ref = customer.id;
      if (apiCarId) {
        const request = await createFinancingRequest({
          customerId: customer.id,
          carId: apiCarId,
          carValue,
          downPayment: firstOffer?.downPayment ?? 0,
          months: years * 12,
          monthlyIncome: income,
          employer: form.employer.trim() || undefined,
          partnerId: chosen[0]?.partnerId,
        });
        ref = request.id;
      }
      await createLead({
        requestType: 'financing',
        customerId: customer.id,
        carId: apiCarId,
        source: 'website',
        interestLevel: 'hot',
        interestNote: summary,
      });
      setReference(ref.slice(0, 8).toUpperCase());
    } catch {
      setError(
        isEn
          ? 'Could not submit. Please try again or contact us on WhatsApp.'
          : 'تعذّر الإرسال. حاول مجدداً أو تواصل معنا عبر واتساب.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {isEn ? 'Financing request received' : 'تم استلام طلب التمويل'}
        </h1>
        <p className="mt-2 text-sm text-foreground/65">
          {isEn
            ? 'Qazan Motors will review your financial details and contact you with approval or rejection.'
            : 'ستراجع قازان موتورز بياناتك المالية وتتواصل معك بالموافقة أو الرفض.'}
        </p>
        <p className="mt-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-bold text-accent">
          {isEn ? 'Reference' : 'رقم الطلب'}: {reference}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={carId ? `/inventory/${carId}` : carSlug ? `/cars/${carSlug}` : '/financing'}
            className="rounded-full border border-foreground/25 px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent"
          >
            {carId || carSlug ? (isEn ? 'Back to car' : 'العودة للسيارة') : isEn ? 'Financing page' : 'صفحة التمويل'}
          </Link>
        </div>
      </div>
    );
  }

  const field =
    'w-full rounded-xl border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';
  const num = (v: string) => v.replace(/[^\d.]/g, '');

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {isEn ? 'Halal financing application' : 'طلب تمويل حلال'}
        </h1>
        <p className="mt-2 text-sm text-foreground/60">
          {isEn
            ? 'We work only with Islamic banks. Enter your financial details — Qazan Motors reviews then contacts you.'
            : 'نتعامل مع بنوك إسلامية فقط. أدخل بياناتك المالية — تراجع قازان موتورز الطلب ثم تتواصل معك.'}
        </p>
      </div>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">{isEn ? 'Car' : 'السيارة'}</h2>
        {carTitle && (
          <p className="rounded-xl border border-accent/25 bg-accent/10 px-3 py-2 font-bold text-foreground">
            {carTitle}
          </p>
        )}
        <Field label={isEn ? 'Car value (JOD)' : 'قيمة السيارة (دينار)'} required>
          <input
            required
            inputMode="numeric"
            className={field}
            value={form.carValue}
            readOnly={carValueParam > 0 && Boolean(carId || carSlug)}
            onChange={(e) => set({ carValue: num(e.target.value) })}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Personal info' : 'البيانات الشخصية'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={isEn ? 'Full name' : 'الاسم الكامل'} required>
            <input required className={field} autoComplete="name" value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} />
          </Field>
          <Field label={isEn ? 'Phone' : 'رقم الهاتف'} required>
            <input required type="tel" dir="ltr" className={field} autoComplete="tel" placeholder="07XXXXXXXX" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
          </Field>
          <Field label={isEn ? 'Email (optional)' : 'البريد الإلكتروني (اختياري)'}>
            <input type="email" dir="ltr" className={field} autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label={isEn ? 'National ID (optional)' : 'الرقم الوطني (اختياري)'}>
            <input inputMode="numeric" dir="ltr" className={field} value={form.nationalId} onChange={(e) => set({ nationalId: e.target.value })} />
          </Field>
          <Field label={isEn ? 'City (optional)' : 'المدينة (اختياري)'}>
            <input className={field} value={form.city} onChange={(e) => set({ city: e.target.value })} />
          </Field>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Financial & employment' : 'البيانات المالية والوظيفية'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={isEn ? 'Employment type' : 'نوع العمل'} required>
            <select required className={field} value={form.employmentType} onChange={(e) => set({ employmentType: e.target.value })}>
              <option value="" disabled>
                {isEn ? 'Select' : 'اختر'}
              </option>
              <option value="employed">{isEn ? 'Employed' : 'موظف'}</option>
              <option value="self-employed">{isEn ? 'Self-employed' : 'أعمال حرة'}</option>
              <option value="retired">{isEn ? 'Retired' : 'متقاعد'}</option>
              <option value="military">{isEn ? 'Military / security' : 'عسكري / أمني'}</option>
            </select>
          </Field>
          <Field label={isEn ? 'Employer (optional)' : 'جهة العمل (اختياري)'}>
            <input className={field} value={form.employer} onChange={(e) => set({ employer: e.target.value })} />
          </Field>
          <Field label={isEn ? 'Job title (optional)' : 'المسمى الوظيفي (اختياري)'}>
            <input className={field} value={form.jobTitle} onChange={(e) => set({ jobTitle: e.target.value })} />
          </Field>
          <Field label={isEn ? 'Monthly income (JOD)' : 'الدخل الشهري (دينار)'} required>
            <input required inputMode="numeric" className={field} value={form.monthlyIncome} onChange={(e) => set({ monthlyIncome: num(e.target.value) })} />
          </Field>
          <Field label={isEn ? 'Other monthly income (optional)' : 'دخل شهري إضافي (اختياري)'}>
            <input inputMode="numeric" className={field} value={form.otherIncome} onChange={(e) => set({ otherIncome: num(e.target.value) })} />
          </Field>
          <Field label={isEn ? 'Monthly obligations (optional)' : 'التزامات شهرية (اختياري)'}>
            <input inputMode="numeric" className={field} value={form.monthlyObligations} onChange={(e) => set({ monthlyObligations: num(e.target.value) })} />
          </Field>
          <Field label={isEn ? 'Years of service (optional)' : 'سنوات الخدمة (اختياري)'}>
            <input inputMode="numeric" className={field} value={form.yearsOfService} onChange={(e) => set({ yearsOfService: num(e.target.value) })} />
          </Field>
          <Field label={isEn ? 'Financing term' : 'مدة التمويل'} required>
            <select required className={field} value={form.years} onChange={(e) => set({ years: e.target.value })}>
              <option value="" disabled>
                {isEn ? 'Select' : 'اختر'}
              </option>
              {[1, 2, 3, 4, 5, 6, 7].map((y) => (
                <option key={y} value={y}>
                  {isEn ? `${y} years` : `${y} سنة`}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground/80">
          <input type="checkbox" checked={form.salaryTransfer} onChange={(e) => set({ salaryTransfer: e.target.checked })} className="accent-accent" />
          {isEn ? 'I can transfer my salary to the bank' : 'أستطيع تحويل الراتب للبنك'}
        </label>
        <Field label={isEn ? 'Notes (optional)' : 'ملاحظات (اختياري)'}>
          <textarea className={`${field} min-h-[88px]`} value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
      </section>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Islamic banks' : 'البنوك الإسلامية'}
          <span className="text-accent"> *</span>
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {banks.length === 0 ? (
            <p className="text-sm text-foreground/55 sm:col-span-2">
              {isEn ? 'No active banks on the site right now.' : 'لا توجد بنوك ظاهرة على الموقع حالياً.'}
            </p>
          ) : (
            banks.map((b) => (
              <label
                key={b.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                  bankIds.includes(b.id)
                    ? 'border-accent bg-accent/10 text-foreground'
                    : 'border-foreground/15 text-foreground/70 hover:border-accent/40'
                }`}
              >
                <input type="checkbox" checked={bankIds.includes(b.id)} onChange={() => toggleBank(b.id)} className="accent-accent" />
                <span className="bank-logo relative h-12 w-28 shrink-0 overflow-hidden rounded-lg bg-black sm:h-14 sm:w-32">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo} alt="" className="h-full w-full object-contain p-1.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{isEn ? b.nameEn : b.nameAr}</span>
                  <span className="block truncate text-[11px] text-success/90">{isEn ? b.productEn : b.productAr}</span>
                </span>
              </label>
            ))
          )}
        </div>
      </section>

      <label className="flex items-start gap-2 text-sm text-foreground/80">
        <input
          type="checkbox"
          required
          checked={form.privacy}
          onChange={(e) => set({ privacy: e.target.checked })}
          className="mt-0.5 accent-accent"
        />
        <span>
          {isEn ? 'I agree to the ' : 'أوافق على '}
          <Link href="/privacy" target="_blank" className="font-semibold text-accent underline">
            {isEn ? 'privacy policy' : 'سياسة الخصوصية'}
          </Link>
          {isEn
            ? ' and to Qazan Motors sharing my details with the selected banks to study my request.'
            : ' وعلى مشاركة قازان موتورز بياناتي مع البنوك المختارة لدراسة طلبي.'}
        </span>
      </label>

      {error && (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent bg-accent/20 py-3.5 text-sm font-bold text-accent hover:bg-accent/30 disabled:opacity-60 sm:w-auto sm:px-10"
      >
        <Send className="h-4 w-4" />
        {submitting
          ? isEn
            ? 'Submitting…'
            : 'جاري الإرسال…'
          : isEn
            ? 'Submit financing request'
            : 'إرسال طلب التمويل'}
      </button>
    </form>
  );
}

export default function FinancingApplyPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-foreground/50">...</p>}>
      <ApplyForm />
    </Suspense>
  );
}
