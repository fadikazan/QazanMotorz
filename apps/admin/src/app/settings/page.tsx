'use client';

import { AdminShell } from '@/components/sidebar';
import { logout } from '@/lib/api';

export default function SettingsPage() {
  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">الإعدادات</h1>
      <div className="max-w-lg space-y-4 rounded-xl border bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-semibold">الحساب</h2>
          <button onClick={logout} className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white">
            تسجيل الخروج
          </button>
        </div>
        <div>
          <h2 className="font-semibold">الفرع</h2>
          <p className="text-sm text-slate-500">Qazan Motors — عمّان (JOD)</p>
        </div>
      </div>
    </AdminShell>
  );
}
