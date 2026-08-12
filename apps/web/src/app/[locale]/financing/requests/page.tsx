'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import {
  loadFinanceApplications,
  updateFinanceApplicationStatus,
  type FinanceApplication,
  type FinanceApplicationStatus,
} from '@/lib/finance-banks';

export default function FinanceRequestsPage() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const [apps, setApps] = useState<FinanceApplication[]>([]);

  function refresh() {
    setApps(loadFinanceApplications());
  }

  useEffect(() => {
    refresh();
  }, []);

  function setStatus(id: string, status: FinanceApplicationStatus) {
    updateFinanceApplicationStatus(id, status);
    refresh();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-accent">
          {isEn ? 'Internal' : 'داخلي'}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-foreground">
          {isEn ? 'Financing requests' : 'طلبات التمويل'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {isEn
            ? 'Review customer financial data, then approve or reject. After approval, issue a bank quote for the customer to take to the bank.'
            : 'راجع بيانات العميل المالية ثم وافق أو ارفض. بعد الموافقة أصدر عرض سعر بنكي ليأخذه العميل إلى البنك.'}
        </p>
      </div>

      {apps.length === 0 && (
        <p className="rounded-2xl border border-dashed border-accent/30 py-16 text-center text-foreground/50">
          {isEn ? 'No applications yet.' : 'لا توجد طلبات بعد.'}
        </p>
      )}

      <div className="space-y-4">
        {apps.map((app) => (
          <article
            key={app.id}
            className="rounded-2xl border border-accent/20 bg-surface-soft p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-accent">{app.id}</p>
                <h2 className="mt-1 text-lg font-bold text-foreground">{app.fullName}</h2>
                <p className="text-sm text-foreground/65">
                  {app.phone}
                  {app.email ? ` · ${app.email}` : ''}
                </p>
                <p className="mt-1 text-sm text-foreground/70">{app.carTitle}</p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  app.status === 'approved'
                    ? 'border-success/40 bg-success/10 text-success'
                    : app.status === 'rejected'
                      ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
                      : 'border-accent/40 bg-accent/10 text-accent'
                }`}
              >
                {app.status === 'pending'
                  ? isEn
                    ? 'Pending'
                    : 'قيد المراجعة'
                  : app.status === 'approved'
                    ? isEn
                      ? 'Approved'
                      : 'موافقة'
                    : isEn
                      ? 'Rejected'
                      : 'رفض'}
              </span>
            </div>

            <div className="mt-4 grid gap-2 text-sm text-foreground/75 sm:grid-cols-3">
              <p>
                {isEn ? 'Income' : 'الدخل'}:{' '}
                <strong>{app.monthlyIncome.toLocaleString('en-US')} JOD</strong>
              </p>
              <p>
                {isEn ? 'Obligations' : 'الالتزامات'}:{' '}
                <strong>{(app.monthlyObligations ?? 0).toLocaleString('en-US')} JOD</strong>
              </p>
              <p>
                {isEn ? 'Term' : 'المدة'}: <strong>{app.years}</strong>
              </p>
              <p>
                {isEn ? 'Employer' : 'جهة العمل'}: <strong>{app.employer || '—'}</strong>
              </p>
              <p>
                {isEn ? 'Salary transfer' : 'تحويل راتب'}:{' '}
                <strong>{app.salaryTransfer ? (isEn ? 'Yes' : 'نعم') : isEn ? 'No' : 'لا'}</strong>
              </p>
              <p>
                {isEn ? 'Banks' : 'البنوك'}:{' '}
                <strong>{app.offersSnapshot.map((o) => o.bankNameAr).join('، ')}</strong>
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStatus(app.id, 'approved')}
                className="rounded-lg border border-success/40 bg-success/10 px-4 py-2 text-xs font-bold text-success hover:bg-success/20"
              >
                {isEn ? 'Approve & contact customer' : 'موافقة وإبلاغ العميل'}
              </button>
              <button
                type="button"
                onClick={() => setStatus(app.id, 'rejected')}
                className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
              >
                {isEn ? 'Reject & contact customer' : 'رفض وإبلاغ العميل'}
              </button>
              <Link
                href={`/financing/bank-quote?${new URLSearchParams({
                  applicationId: app.id,
                  carId: app.carId,
                  carSlug: app.carSlug,
                  carTitle: app.carTitle,
                  carValue: String(app.carPrice),
                  currency: app.currency,
                  years: String(app.years),
                  banks: app.bankIds.join(','),
                  customerName: app.fullName,
                  phone: app.phone,
                }).toString()}`}
                className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-bold text-accent hover:bg-accent/20"
              >
                {isEn ? 'Issue bank quote' : 'إصدار عرض سعر بنكي'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
