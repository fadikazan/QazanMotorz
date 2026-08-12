'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import {
  FINANCE_STATUS_AR,
  approveFinancing,
  getFinancingRequests,
} from '@/lib/api';

const FILTERS = [
  { key: '', label: 'الكل' },
  { key: 'submitted', label: 'مقدّم' },
  { key: 'under_review', label: 'قيد المراجعة' },
  { key: 'approved', label: 'موافَق' },
  { key: 'rejected', label: 'مرفوض' },
];

type FinanceRow = {
  id: string;
  status: string;
  carValue: number | string;
  downPayment: number | string;
  months: number;
  monthlyInstallment?: number | string | null;
  monthlyIncome?: number | string | null;
  employer?: string | null;
  decisionNotes?: string | null;
  createdAt: string;
  customer?: { fullName?: string; phone?: string; email?: string };
  car?: { year?: number; make?: { name?: string }; model?: { name?: string } };
  partner?: { name?: string } | null;
};

export default function FinancingAdminPage() {
  const [requests, setRequests] = useState<FinanceRow[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await getFinancingRequests(status || undefined);
      setRequests(r.data as FinanceRow[]);
    } catch {
      setRequests([]);
      setError('تعذّر تحميل طلبات التمويل');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell
      title="طلبات التمويل"
      actions={
        <button
          type="button"
          onClick={() => load()}
          className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          تحديث
        </button>
      }
    >
      {error && <p className="mb-4 text-sm text-amber-700">{error}</p>}

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key || 'all'}
            type="button"
            onClick={() => setStatus(f.key)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              status === f.key ? 'bg-primary text-white' : 'border bg-white text-slate-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const carTitle = [
              req.car?.make?.name,
              req.car?.model?.name,
              req.car?.year,
            ]
              .filter(Boolean)
              .join(' ');
            const canDecide = ['submitted', 'under_review'].includes(req.status);
            return (
              <article key={req.id} className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{req.customer?.fullName ?? 'عميل'}</h2>
                    <p className="text-sm text-slate-500">
                      {req.customer?.phone ?? '—'}
                      {req.customer?.email ? ` · ${req.customer.email}` : ''}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      السيارة: {carTitle || '—'}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                    {FINANCE_STATUS_AR[req.status] ?? req.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                  <Stat label="قيمة السيارة" value={`${Number(req.carValue).toLocaleString('en-US')} JOD`} />
                  <Stat label="الدفعة الأولى" value={`${Number(req.downPayment).toLocaleString('en-US')} JOD`} />
                  <Stat label="المدة" value={`${req.months} شهر`} />
                  <Stat
                    label="القسط الشهري"
                    value={
                      req.monthlyInstallment != null
                        ? `${Number(req.monthlyInstallment).toLocaleString('en-US')} JOD`
                        : '—'
                    }
                  />
                  <Stat
                    label="الدخل الشهري"
                    value={
                      req.monthlyIncome != null
                        ? `${Number(req.monthlyIncome).toLocaleString('en-US')} JOD`
                        : '—'
                    }
                  />
                  <Stat label="جهة العمل" value={req.employer || '—'} />
                  <Stat label="الشريك التمويلي" value={req.partner?.name || '—'} />
                  <Stat label="تاريخ الطلب" value={new Date(req.createdAt).toLocaleString('en-GB')} />
                </div>

                {canDecide && (
                  <div className="mt-4 space-y-2 border-t pt-4">
                    <input
                      className="w-full rounded-xl border px-3 py-2 text-sm"
                      placeholder="ملاحظات القرار (اختياري)"
                      value={notes[req.id] ?? ''}
                      onChange={(e) => setNotes((n) => ({ ...n, [req.id]: e.target.value }))}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          approveFinancing(req.id, 'under_review', notes[req.id]).then(load)
                        }
                        className="rounded-lg border px-3 py-1.5 text-sm"
                      >
                        قيد المراجعة
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          approveFinancing(req.id, 'approved', notes[req.id]).then(load)
                        }
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white"
                      >
                        موافقة
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          approveFinancing(req.id, 'rejected', notes[req.id]).then(load)
                        }
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                )}

                {req.decisionNotes && (
                  <p className="mt-3 text-xs text-slate-500">ملاحظات: {req.decisionNotes}</p>
                )}
              </article>
            );
          })}
          {!requests.length && (
            <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
              لا توجد طلبات تمويل في هذا الفلتر
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="font-semibold text-slate-800">{value}</p>
    </div>
  );
}
