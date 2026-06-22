'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { approveFinancing, getFinancingRequests } from '@/lib/api';

export default function FinancingAdminPage() {
  const [requests, setRequests] = useState<Array<Record<string, unknown>>>([]);

  function load() {
    getFinancingRequests().then((r) => setRequests(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { load(); }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">طلبات التمويل</h1>
      <div className="space-y-3">
        {requests.map((req) => (
          <div key={req.id as string} className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm">
            <div>
              <p className="font-medium">{(req.customer as { fullName?: string })?.fullName}</p>
              <p className="text-sm text-slate-500">
                {Number(req.carValue)} JOD · {req.months as number} شهر · {req.status as string}
              </p>
            </div>
            {req.status === 'submitted' && (
              <div className="flex gap-2">
                <button
                  onClick={() => approveFinancing(req.id as string, 'approved').then(load)}
                  className="rounded-lg bg-green-600 px-3 py-1 text-sm text-white"
                >
                  موافقة
                </button>
                <button
                  onClick={() => approveFinancing(req.id as string, 'rejected').then(load)}
                  className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white"
                >
                  رفض
                </button>
              </div>
            )}
          </div>
        ))}
        {!requests.length && <p className="text-slate-500">لا توجد طلبات</p>}
      </div>
    </AdminShell>
  );
}
