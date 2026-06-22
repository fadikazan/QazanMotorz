'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getDashboardStats, type DashboardStats } from '@/lib/api';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setError('سجّل الدخول لعرض الإحصائيات'));
  }, []);

  const kpis = stats
    ? [
        { label: 'السيارات المتاحة', value: stats.availableCars },
        { label: 'عملاء جدد (الشهر)', value: stats.newCustomers },
        { label: 'Leads جديدة', value: stats.newLeads },
        { label: 'طلبات تمويل', value: stats.financingRequests },
        { label: 'أقساط متأخرة', value: stats.overdueInstallments },
        { label: 'مستحقة اليوم', value: stats.dueToday },
        { label: 'إيرادات الشهر', value: `${stats.revenueThisMonth.toLocaleString()} JOD` },
        { label: 'أرباح الشهر', value: `${stats.profitThisMonth.toLocaleString()} JOD` },
      ]
    : [];

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">لوحة التحكم</h1>
      {error && <p className="mb-4 text-amber-600">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(stats ? kpis : Array(4).fill({ label: '...', value: '—' })).map((kpi) => (
          <div key={kpi.label} className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold">{kpi.value}</p>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
