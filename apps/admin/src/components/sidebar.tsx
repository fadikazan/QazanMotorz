'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  Users,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  Package,
  Calendar,
  Bell,
  LineChart,
  LogOut,
} from 'lucide-react';
import { logout } from '@/lib/api';

const nav = [
  { href: '/', icon: LayoutDashboard, label: 'لوحة التحكم' },
  { href: '/inventory', icon: Car, label: 'المخزون' },
  { href: '/crm', icon: Users, label: 'العملاء' },
  { href: '/financing', icon: CreditCard, label: 'التمويل' },
  { href: '/contracts', icon: FileText, label: 'العقود' },
  { href: '/collections', icon: BarChart3, label: 'التحصيل' },
  { href: '/appointments', icon: Calendar, label: 'المواعيد' },
  { href: '/reports', icon: LineChart, label: 'التقارير' },
  { href: '/notifications', icon: Bell, label: 'الإشعارات' },
  { href: '/wholesale', icon: Package, label: 'الجملة' },
  { href: '/settings', icon: Settings, label: 'الإعدادات' },
];

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 right-0 w-64 bg-sidebar text-white">
      <div className="border-b border-white/10 p-6">
        <h1 className="text-lg font-bold">Qazan Motors</h1>
        <p className="text-xs text-white/60">لوحة التحكم</p>
      </div>
      <nav className="space-y-1 p-4">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="absolute bottom-4 w-full px-4">
        <button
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

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('qazan_token')) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="mr-64">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <p className="text-sm text-slate-500">مرحباً، مدير المعرض</p>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
