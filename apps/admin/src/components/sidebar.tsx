'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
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
  Inbox,
  Menu,
  X,
} from 'lucide-react';
import { getNewLeadsCount, logout } from '@/lib/api';

type NavItem = { href: string; icon: typeof Car; label: string };
type NavGroup = { title: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    title: 'الرئيسية',
    items: [
      { href: '/', icon: LayoutDashboard, label: 'لوحة التحكم' },
      { href: '/site-actions', icon: ToggleLeft, label: 'التحكم في الواجهة' },
      { href: '/requests', icon: Inbox, label: 'صندوق الطلبات' },
    ],
  },
  {
    title: 'المعرض',
    items: [
      { href: '/inventory', icon: Car, label: 'السيارات' },
      { href: '/plates', icon: Hash, label: 'الأرقام المميزة' },
      { href: '/partners', icon: Handshake, label: 'المعارض والشركاء' },
    ],
  },
  {
    title: 'الطلبات والمتابعة',
    items: [
      { href: '/valuation', icon: Calculator, label: 'التقييم والاستبدال' },
      { href: '/financing', icon: CreditCard, label: 'طلبات التمويل' },
      { href: '/follow-up?tab=appointments', icon: ClipboardList, label: 'المتابعة والمواعيد' },
    ],
  },
  {
    title: 'العملاء والمبيعات',
    items: [
      { href: '/crm', icon: Users, label: 'العملاء' },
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

/** عدد طلبات الموقع الجديدة (مرحلة «جديد») — يحدَّث كل دقيقة ويظهر في عنوان التبويب */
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

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const newLeads = useNewLeadsCount();

  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden />}
    <aside
      className={`fixed inset-y-0 right-0 z-40 flex w-64 flex-col bg-sidebar text-white transition-transform lg:translate-x-0 ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link href="/" className="block" aria-label="Qazan Motors — لوحة التحكم">
          <Image
            src="/brand/qazan-logo.png"
            alt="Qazan Motors"
            width={912}
            height={297}
            className="h-12 w-auto"
            priority
          />
          <span className="mt-1.5 block text-[11px] font-medium text-white/50">لوحة إدارة المعرض</span>
        </Link>
        <button type="button" onClick={onClose} className="text-white/60 lg:hidden" aria-label="إغلاق القائمة">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-white/35">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                      active
                        ? 'bg-accent/10 font-semibold text-white before:absolute before:inset-y-1.5 before:right-0 before:w-1 before:rounded-full before:bg-accent'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-accent' : ''}`} />
                    {item.label}
                    {item.href === '/requests' && newLeads > 0 && (
                      <span className="ms-auto rounded-full bg-attention px-2 py-0.5 text-[11px] font-bold text-white">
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
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px]" />
          خروج
        </button>
      </div>
    </aside>
    </>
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
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!localStorage.getItem('qazan_token')) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <div className="lg:mr-64">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-lg border p-2 text-slate-700 lg:hidden"
            aria-label="فتح القائمة"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="me-auto">
            {title ? (
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{title}</h1>
            ) : (
              <p className="text-sm text-slate-500">مرحباً، مدير المعرض</p>
            )}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
