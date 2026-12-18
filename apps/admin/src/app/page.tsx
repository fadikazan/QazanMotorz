'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, CreditCard, ClipboardList, Users, CalendarCheck, Inbox, Handshake } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import { APPT_STATUS_AR, getDashboardStats, type DashboardStats } from '@/lib/api';

const QUICK = [
  { href: '/requests', icon: Inbox, label: 'الطلبات' },
  { href: '/inventory', icon: Car, label: 'السيارات' },
  { href: '/follow-up?tab=appointments', icon: ClipboardList, label: 'المواعيد' },
  { href: '/financing', icon: CreditCard, label: 'التمويل' },
  { href: '/crm', icon: Users, label: 'العملاء' },
  { href: '/partners', icon: Handshake, label: 'الشركاء' },
];

const jod = (n: number) => `${n.toLocaleString('en-US')} JOD`;

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setError('سجّل الدخول لعرض الإحصائيات'));
  }, []);

  const main = [
    { label: 'طلبات جديدة', value: stats?.newLeads, href: '/requests', icon: Inbox, hot: true },
    { label: 'مواعيد بانتظار التأكيد', value: stats?.pendingAppointments ?? 0, href: '/follow-up?tab=appointments', icon: CalendarCheck },
    { label: 'السيارات المتاحة', value: stats?.availableCars, href: '/inventory', icon: Car },
    { label: 'طلبات التمويل', value: stats?.financingRequests, href: '/financing', icon: CreditCard },
  ];
  const secondary = stats
    ? [
        { label: 'عملاء جدد هذا الشهر', value: stats.newCustomers },
        { label: 'أقساط متأخرة', value: stats.overdueInstallments },
        { label: 'إيرادات الشهر', value: jod(stats.revenueThisMonth) },
        { label: 'أرباح الشهر', value: jod(stats.profitThisMonth) },
      ]
    : [];

  return (
    <AdminShell title="لوحة التحكم">
      {error && <p className="mb-4 text-amber-600">{error}</p>}

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {main.map((k) => {
          const hot = k.hot && Number(k.value) > 0;
          return (
            <Link
              key={k.label}
              href={k.href}
              className={`group rounded-2xl border bg-white p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md ${
                hot ? 'border-attention/40 ring-1 ring-attention/20' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-slate-500">{k.label}</p>
                <k.icon className={`h-5 w-5 ${hot ? 'text-attention' : 'text-primary'}`} />
              </div>
              <p className={`mt-2 text-3xl font-bold ${hot ? 'text-attention' : 'text-slate-900'}`}>
                {stats ? (k.value ?? 0) : '—'}
              </p>
            </Link>
          );
        })}
      </div>

      {secondary.length > 0 && (
        <div className="mb-6 grid grid-cols-2 divide-slate-100 rounded-2xl border bg-white shadow-sm lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
          {secondary.map((k) => (
            <div key={k.label} className="px-4 py-3">
              <p className="text-xs text-slate-500">{k.label}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-800">{k.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {QUICK.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="flex flex-col items-center gap-1.5 rounded-xl border bg-white px-2 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-primary/40 hover:text-primary"
          >
            <q.icon className="h-5 w-5 text-primary" />
            {q.label}
          </Link>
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
