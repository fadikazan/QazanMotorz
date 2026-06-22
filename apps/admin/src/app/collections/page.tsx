'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getCollectionsSummary, getInstallments } from '@/lib/api';

export default function CollectionsPage() {
  const [summary, setSummary] = useState<{ dueToday: number; overdue: number; collectedThisMonth: number } | null>(null);
  const [installments, setInstallments] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getCollectionsSummary().then(setSummary).catch(() => {});
    getInstallments('overdue').then((r) => setInstallments(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }, []);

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
          <div key={inst.id as string} className="rounded-lg border bg-white p-4 text-sm">
            <span>{Number(inst.amount)} JOD</span>
            <span className="mx-2 text-slate-400">·</span>
            <span>{new Date(inst.dueDate as string).toLocaleDateString('ar-JO')}</span>
          </div>
        ))}
        {!installments.length && <p className="text-slate-500">لا توجد متأخرات</p>}
      </div>
    </AdminShell>
  );
}
