'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getAppointments, updateAppointmentStatus } from '@/lib/api';

export default function AppointmentsPage() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);

  function reload() {
    getAppointments().then((r) => setItems(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { reload(); }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">المواعيد</h1>
      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id as string} className="flex items-center justify-between rounded-xl border bg-white p-4">
            <div>
              <p className="font-medium">{(a.customer as { fullName?: string })?.fullName ?? '—'}</p>
              <p className="text-sm text-slate-500">
                {new Date(a.scheduledAt as string).toLocaleString('ar-JO')}
              </p>
              <p className="text-xs text-slate-400">{a.status as string}</p>
            </div>
            <div className="flex gap-2">
              {['confirmed', 'completed', 'cancelled'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateAppointmentStatus(a.id as string, s).then(reload)}
                  className="rounded border px-2 py-1 text-xs hover:bg-slate-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
        {!items.length && <p className="text-slate-500">لا توجد مواعيد</p>}
      </div>
    </AdminShell>
  );
}
