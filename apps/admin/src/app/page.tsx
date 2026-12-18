'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, CreditCard, ClipboardList, Users, CalendarCheck, Inbox } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import { APPT_STATUS_AR, getDashboardStats, type DashboardStats } from '@/lib/api';

const QUICK = [
  { href: '/requests', icon: Inbox, label: 'صندوق الطلبات', desc: 'كل طلبات الموقع بنوعها ومرحلتها' },
  { href: '/inventory', icon: Car, label: 'السيارات', desc: 'إدارة السيارات والصور والمواصفات' },
  { href: '/partners', icon: CreditCard, label: 'المعارض والشركاء', desc: 'معارض · بنوك · تأمين · فحص · كفالة' },
  { href: '/financing', icon: CreditCard, label: 'طلبات التمويل', desc: 'مراجعة وموافقة الطلبات' },
  { href: '/follow-up?tab=appointments', icon: ClipboardList, label: 'المتابعة والمواعيد', desc: 'متابعة العملاء وحجز المواعيد' },
  { href: '/crm', icon: Users, label: 'العملاء', desc: 'CRM وخط الأنابيب' },
];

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
        { label: 'مواعيد معاينة جديدة', value: stats.pendingAppointments ?? 0 },
        { label: 'عملاء جدد (الشهر)', value: stats.newCustomers },
        { label: 'طلبات جديدة', value: stats.newLeads },
        { label: 'طلبات تمويل', value: stats.financingRequests },
        { label: 'أقساط متأخرة', value: stats.overdueInstallments },
        { label: 'إيرادات الشهر', value: `${stats.revenueThisMonth.toLocaleString('en-US')} JOD` },
        { label: 'أرباح الشهر', value: `${stats.profitThisMonth.toLocaleString('en-US')} JOD` },
      ]
    : [];

  return (
    <AdminShell title="لوحة التحكم">
      {error && <p className="mb-4 text-amber-600">{error}</p>}

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="rounded-2xl border bg-white p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md"
          >
            <q.icon className="mb-2 h-6 w-6 text-primary" />
            <p className="font-bold text-slate-900">{q.label}</p>
            <p className="text-xs text-slate-500">{q.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(stats ? kpis : Array(4).fill({ label: '...', value: '—' })).map((kpi, i) => (
          <div key={`${kpi.label}-${i}`} className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold">{kpi.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-slate-900">مواعيد المعاينة القادمة</h2>
            {(stats?.pendingAppointments ?? 0) > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                {stats?.pendingAppointments} بانتظار التأكيد
              </span>
            )}
          </div>
          <Link
            href="/follow-up?tab=appointments"
            className="text-sm font-semibold text-primary hover:underline"
          >
            عرض الكل
          </Link>
        </div>

        <div className="space-y-3">
          {(stats?.upcomingAppointments ?? []).map((a) => {
            const carTitle = [a.car?.make?.name, a.car?.model?.name, a.car?.year]
              .filter(Boolean)
              .join(' ');
            return (
              <article
                key={a.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
              >
                <div>
                  <p className="font-bold text-slate-900">{a.customer?.fullName ?? 'عميل'}</p>
                  <p className="text-sm text-slate-500" dir="ltr">
                    {a.customer?.phone ?? '—'}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{carTitle || '—'}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(a.scheduledAt).toLocaleString('en-GB')}
                    {a.branch?.name ? ` · ${a.branch.name}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">
                  {APPT_STATUS_AR[a.status] ?? a.status}
                </span>
              </article>
            );
          })}
          {stats && !(stats.upcomingAppointments?.length) && (
            <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-slate-500">
              لا توجد مواعيد معاينة قادمة حالياً
            </p>
          )}
          {!stats && !error && (
            <p className="text-sm text-slate-400">جاري التحميل…</p>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
