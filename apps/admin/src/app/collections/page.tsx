'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getCollectionsSummary, getInstallments, recordPayment } from '@/lib/api';

export default function CollectionsPage() {
  const [summary, setSummary] = useState<{ dueToday: number; overdue: number; collectedThisMonth: number } | null>(null);
  const [installments, setInstallments] = useState<Array<Record<string, unknown>>>([]);
  const [payForm, setPayForm] = useState<{ id: string; amount: string } | null>(null);

  function reload() {
    getCollectionsSummary().then(setSummary).catch(() => {});
    getInstallments('overdue').then((r) => setInstallments(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { reload(); }, []);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!payForm) return;
    await recordPayment({
      installmentId: payForm.id,
      amount: Number(payForm.amount),
      method: 'cash',
    });
    setPayForm(null);
    reload();
  }

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">التحصيل</h1>
      {summary && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">مستحقة اليوم</p><p className="text-2xl font-bold">{summary.dueToday}</p></div>
          <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">متأخرة</p><p className="text-2xl font-bold text-red-600">{summary.overdue}</p></div>
          <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">محصّل هذا الشهر</p><p className="text-2xl font-bold text-green-600">{summary.collectedThisMonth.toLocaleString()} JOD</p></div>
        </div>
      )}
      <h2 className="mb-3 font-semibold">الأقساط المتأخرة</h2>
      <div className="space-y-2">
        {installments.map((inst) => (
          <div key={inst.id as string} className="flex items-center justify-between rounded-lg border bg-white p-4 text-sm">
            <div>
              <span className="font-medium">{Number(inst.amount)} JOD</span>
              <span className="mx-2 text-slate-400">·</span>
              <span>{new Date(inst.dueDate as string).toLocaleDateString('ar-JO')}</span>
            </div>
            <button
              type="button"
              onClick={() => setPayForm({ id: inst.id as string, amount: String(inst.amount) })}
              className="rounded bg-primary px-3 py-1 text-white"
            >
              تسجيل دفعة
            </button>
          </div>
        ))}
        {!installments.length && <p className="text-slate-500">لا توجد متأخرات</p>}
      </div>

      {payForm && (
        <form onSubmit={handlePay} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-xl bg-white p-6">
            <h3 className="mb-4 font-bold">تسجيل دفعة</h3>
            <input
              type="number"
              value={payForm.amount}
              onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
              className="mb-4 w-full rounded border px-3 py-2"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded bg-primary py-2 text-white">تأكيد</button>
              <button type="button" onClick={() => setPayForm(null)} className="flex-1 rounded border py-2">إلغاء</button>
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
