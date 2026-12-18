'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  Users,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  Package,
  Bell,
  LineChart,
  LogOut,
  ClipboardList,
  Calculator,
  Handshake,
  Hash,
  ToggleLeft,
} from 'lucide-react';
import { getNewLeadsCount, logout } from '@/lib/api';

type NavItem = { href: string; icon: typeof Car; label: string };
type NavGroup = { title: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    title: 'الرئيسية',
    items: [{ href: '/', icon: LayoutDashboard, label: 'لوحة التحكم' }],
  },
  {
    title: 'المعرض',
    items: [
      { href: '/inventory', icon: Car, label: 'السيارات' },
      { href: '/plates', icon: Hash, label: 'الأرقام المميزة' },
      { href: '/partners', icon: Handshake, label: 'المعارض والشركاء' },
      { href: '/site-actions', icon: ToggleLeft, label: 'تنظيم الطلبات' },
      { href: '/valuation', icon: Calculator, label: 'التقييم والاستبدال' },
      { href: '/financing', icon: CreditCard, label: 'طلبات التمويل' },
      { href: '/follow-up?tab=appointments', icon: ClipboardList, label: 'المتابعة والمواعيد' },
    ],
  },
  {
    title: 'العملاء والعمليات',
    items: [
      { href: '/crm', icon: Users, label: 'العملاء (CRM)' },
      { href: '/contracts', icon: FileText, label: 'العقود' },
      { href: '/collections', icon: BarChart3, label: 'التحصيل' },
    ],
  },
  {
    title: 'النظام',
    items: [
      { href: '/reports', icon: LineChart, label: 'التقارير' },
      { href: '/notifications', icon: Bell, label: 'الإشعارات' },
      { href: '/wholesale', icon: Package, label: 'الجملة' },
      { href: '/settings', icon: Settings, label: 'الإعدادات' },
    ],
  },
];

const NEW_LEADS_POLL_MS = 60_000;

/** عدد طلبات العملاء الجديدة (مرحلة «جديد») — يحدَّث كل دقيقة ويظهر في عنوان التبويب */
function useNewLeadsCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () =>
      getNewLeadsCount()
        .then((r) => alive && setCount(r.count))
        .catch(() => undefined);
    load();
    const timer = setInterval(load, NEW_LEADS_POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, '');
    document.title = count > 0 ? `(${count}) ${base}` : base;
  }, [count]);
  return count;
}

export function Sidebar() {
  const pathname = usePathname();
  const newLeads = useNewLeadsCount();

  return (
    <aside className="fixed inset-y-0 right-0 z-30 flex w-64 flex-col bg-sidebar text-white">
      <div className="border-b border-white/10 p-6">
        <h1 className="text-lg font-bold">Qazan Motors</h1>
        <p className="text-xs text-white/60">لوحة التحكم — إدارة المعرض</p>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto p-4">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-white/40">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-white/15 font-semibold text-white'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.label}
                    {item.href === '/crm' && newLeads > 0 && (
                      <span className="ms-auto rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                        {newLeads}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/60 hover:bg-white/10"
        >
          <LogOut className="h-5 w-5" />
          خروج
        </button>
      </div>
    </aside>
  );
}

export function AdminShell({
  children,
  title,
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  actions?: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('qazan_token')) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="mr-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            {title ? (
              <h1 className="text-lg font-bold text-slate-900">{title}</h1>
            ) : (
              <p className="text-sm text-slate-500">مرحباً، مدير المعرض</p>
            )}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
