'use client';

import { Suspense, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { CheckCircle2, FileText, Send } from 'lucide-react';
import {
  computeBankOffers,
  makeApplicationId,
  mapPartnerToFinanceBank,
  saveFinanceApplication,
  type FinanceApplication,
  type FinanceBank,
} from '@/lib/finance-banks';
import { createCustomer, createFinancingRequest, getFinancingPartners } from '@/lib/api';

function ApplyForm() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const params = useSearchParams();

  const carId = params.get('carId') ?? '';
  const carSlug = params.get('carSlug') ?? '';
  const carTitle = params.get('carTitle') ?? (isEn ? 'Electric vehicle' : 'سيارة كهربائية');
  const carValue = Number(params.get('carValue')) || 25000;
  const years = Number(params.get('years')) || 7;
  const preferredBankId = params.get('preferredBank') ?? '';
  const banksParam = params.get('banks') ?? '';

  const [banks, setBanks] = useState<FinanceBank[]>([]);
  const [bankIds, setBankIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    getFinancingPartners()
      .then((rows) => {
        if (cancelled) return;
        const list = Array.isArray(rows) ? rows.map(mapPartnerToFinanceBank) : [];
        setBanks(list);
        const fromQuery = banksParam
          .split(',')
          .filter((id) => list.some((b) => b.id === id));
        if (fromQuery.length) {
          setBankIds(fromQuery);
        } else if (preferredBankId && list.some((b) => b.id === preferredBankId)) {
          setBankIds([preferredBankId]);
        } else {
          setBankIds(list.slice(0, 2).map((b) => b.id));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBanks([]);
          setBankIds([]);
        }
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
    employer: '',
    jobTitle: '',
    employmentType: 'employed',
    monthlyIncome: 1500,
    otherIncome: 0,
    monthlyObligations: 0,
    yearsOfService: 1,
    salaryTransfer: false,
    notes: '',
    years,
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FinanceApplication | null>(null);
  const [error, setError] = useState('');

  function toggleBank(id: string) {
    setBankIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!bankIds.length) {
      setError(isEn ? 'Select at least one bank.' : 'اختر بنكاً واحداً على الأقل.');
      return;
    }
    if (form.monthlyIncome <= 0) {
      setError(isEn ? 'Enter a valid monthly income.' : 'أدخل دخلاً شهرياً صالحاً.');
      return;
    }

    setSubmitting(true);
    try {
      const offersSnapshot = bankIds
        .map((id) => banks.find((b) => b.id === id))
        .filter(Boolean)
        .map((bank) => {
          const offers = computeBankOffers(bank!, carValue, form.years);
          return {
            bankId: bank!.id,
            bankNameAr: bank!.nameAr,
            variants: offers.map((o) => ({
              labelAr: o.variant.labelAr,
              years: o.years,
              downPayment: o.downPayment,
              monthly: o.monthly,
              ratePct: o.ratePct,
            })),
          };
        });

      const app: FinanceApplication = {
        id: makeApplicationId(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        carId: carId || carSlug || 'temp-car',
        carSlug,
        carTitle,
        carPrice: carValue,
        currency: 'JOD',
        years: form.years,
        bankIds,
        preferredBankId: preferredBankId || bankIds[0],
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        nationalId: form.nationalId.trim() || undefined,
        city: form.city.trim() || undefined,
        employer: form.employer.trim() || undefined,
        jobTitle: form.jobTitle.trim() || undefined,
        employmentType: form.employmentType,
        monthlyIncome: form.monthlyIncome,
        otherIncome: form.otherIncome || undefined,
        monthlyObligations: form.monthlyObligations || undefined,
        yearsOfService: form.yearsOfService || undefined,
        salaryTransfer: form.salaryTransfer,
        notes: form.notes.trim() || undefined,
        offersSnapshot,
      };

      saveFinanceApplication(app);

      // محاولة إرسال للـ API إن وُجد — لا يوقف التدفق عند الفشل
      try {
        const customer = await createCustomer({
          fullName: app.fullName,
          phone: app.phone,
          email: app.email,
          source: 'website-finance',
        });
        if (carId) {
          await createFinancingRequest({
            customerId: customer.id,
            carId,
            carValue,
            downPayment: offersSnapshot[0]?.variants[0]?.downPayment ?? Math.round(carValue * 0.2),
            months: form.years * 12,
            monthlyIncome: form.monthlyIncome,
          });
        }
      } catch {
        /* محلي فقط */
      }

      setResult(app);
    } catch {
      setError(isEn ? 'Could not submit. Try again.' : 'تعذّر الإرسال. حاول مجدداً.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const quoteParams = new URLSearchParams({
      carSlug: result.carSlug,
      carValue: String(result.carPrice),
      currency: result.currency,
      customerName: result.fullName,
      phone: result.phone,
      bankId: result.preferredBankId || result.bankIds[0] || 'arab-islamic',
    });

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
          {isEn ? 'Reference' : 'رقم الطلب'}: {result.id}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/financing/bank-quote?${quoteParams.toString()}`}
            className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent/15 px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent/25"
          >
            <FileText className="h-4 w-4" />
            {isEn ? 'Issue vehicle quotation' : 'إصدار عرض سعر مركبة'}
          </Link>
          {carSlug ? (
            <Link
              href={`/cars/${carSlug}`}
              className="rounded-full border border-foreground/25 px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent"
            >
              {isEn ? 'Back to car' : 'العودة للسيارة'}
            </Link>
          ) : (
            <Link
              href="/financing"
              className="rounded-full border border-foreground/25 px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent"
            >
              {isEn ? 'Financing page' : 'صفحة التمويل'}
            </Link>
          )}
        </div>
      </div>
    );
  }

  const field =
    'w-full rounded-xl border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent';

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

      <div className="rounded-2xl border border-accent/20 bg-surface-soft p-4 text-sm">
        <p className="font-semibold text-foreground">{carTitle}</p>
        <p className="mt-1 text-foreground/60">
          {isEn ? 'Car value' : 'قيمة السيارة'}:{' '}
          <strong className="text-accent">{carValue.toLocaleString('en-US')} JOD</strong>
        </p>
      </div>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Personal info' : 'البيانات الشخصية'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            className={field}
            placeholder={isEn ? 'Full name' : 'الاسم الكامل'}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <input
            required
            className={field}
            placeholder={isEn ? 'Phone' : 'رقم الهاتف'}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            type="email"
            className={field}
            placeholder={isEn ? 'Email (optional)' : 'البريد (اختياري)'}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className={field}
            placeholder={isEn ? 'National ID' : 'الرقم الوطني'}
            value={form.nationalId}
            onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
          />
          <input
            className={field}
            placeholder={isEn ? 'City' : 'المدينة'}
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Financial & employment' : 'البيانات المالية والوظيفية'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className={field}
            placeholder={isEn ? 'Employer' : 'جهة العمل'}
            value={form.employer}
            onChange={(e) => setForm({ ...form, employer: e.target.value })}
          />
          <input
            className={field}
            placeholder={isEn ? 'Job title' : 'المسمى الوظيفي'}
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
          />
          <select
            className={field}
            value={form.employmentType}
            onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
          >
            <option value="employed">{isEn ? 'Employed' : 'موظف'}</option>
            <option value="self-employed">{isEn ? 'Self-employed' : 'أعمال حرة'}</option>
            <option value="retired">{isEn ? 'Retired' : 'متقاعد'}</option>
            <option value="military">{isEn ? 'Military / security' : 'عسكري / أمني'}</option>
          </select>
          <input
            required
            type="number"
            min={1}
            className={field}
            placeholder={isEn ? 'Monthly income (JOD)' : 'الدخل الشهري (دينار)'}
            value={form.monthlyIncome}
            onChange={(e) => setForm({ ...form, monthlyIncome: Number(e.target.value) })}
          />
          <input
            type="number"
            min={0}
            className={field}
            placeholder={isEn ? 'Other income' : 'دخل إضافي'}
            value={form.otherIncome}
            onChange={(e) => setForm({ ...form, otherIncome: Number(e.target.value) })}
          />
          <input
            type="number"
            min={0}
            className={field}
            placeholder={isEn ? 'Monthly obligations' : 'التزامات شهرية'}
            value={form.monthlyObligations}
            onChange={(e) => setForm({ ...form, monthlyObligations: Number(e.target.value) })}
          />
          <input
            type="number"
            min={0}
            className={field}
            placeholder={isEn ? 'Years of service' : 'سنوات الخدمة'}
            value={form.yearsOfService}
            onChange={(e) => setForm({ ...form, yearsOfService: Number(e.target.value) })}
          />
          <select
            className={field}
            value={form.years}
            onChange={(e) => setForm({ ...form, years: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((y) => (
              <option key={y} value={y}>
                {isEn ? `${y} years` : `${y} سنة`}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground/80">
          <input
            type="checkbox"
            checked={form.salaryTransfer}
            onChange={(e) => setForm({ ...form, salaryTransfer: e.target.checked })}
            className="accent-accent"
          />
          {isEn ? 'I can transfer salary to the bank' : 'أستطيع تحويل الراتب للبنك'}
        </label>
        <textarea
          className={`${field} min-h-[88px]`}
          placeholder={isEn ? 'Notes (optional)' : 'ملاحظات (اختياري)'}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </section>

      <section className="space-y-3 rounded-2xl border border-accent/20 bg-surface-soft p-5">
        <h2 className="text-lg font-bold text-foreground">
          {isEn ? 'Islamic banks' : 'البنوك الإسلامية المختارة'}
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {banks.length === 0 ? (
            <p className="text-sm text-foreground/55 sm:col-span-2">
              {isEn
                ? 'No active banks on the site right now.'
                : 'لا توجد بنوك ظاهرة على الموقع حالياً.'}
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
                <input
                  type="checkbox"
                  checked={bankIds.includes(b.id)}
                  onChange={() => toggleBank(b.id)}
                  className="accent-accent"
                />
                <span className="relative h-12 w-28 shrink-0 overflow-hidden rounded-lg bg-black sm:h-14 sm:w-32">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo} alt="" className="h-full w-full object-contain p-1.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {isEn ? b.nameEn : b.nameAr}
                  </span>
                  <span className="block truncate text-[11px] text-success/90">
                    {isEn ? b.productEn : b.productAr}
                  </span>
                </span>
              </label>
            ))
          )}
        </div>
      </section>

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
