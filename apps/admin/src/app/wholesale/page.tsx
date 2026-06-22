'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getWholesaleOrders } from '@/lib/api';

export default function WholesalePage() {
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getWholesaleOrders().then((r) => setOrders(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">البيع بالجملة (B2B)</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o.id as string} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex justify-between">
              <span>{(o.dealer as { companyName?: string })?.companyName ?? 'تاجر'}</span>
              <span className="font-bold">{Number(o.total).toLocaleString()} {o.currency as string}</span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{(o.items as unknown[])?.length ?? 0} سيارات · {o.status as string}</p>
          </div>
        ))}
        {!orders.length && <p className="text-slate-500">لا توجد طلبات جملة</p>}
      </div>
    </AdminShell>
  );
}
