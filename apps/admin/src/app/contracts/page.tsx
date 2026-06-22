'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getContracts } from '@/lib/api';

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getContracts().then((r) => setContracts(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">العقود</h1>
      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3 text-right">رقم العقد</th>
              <th className="p-3 text-right">النوع</th>
              <th className="p-3 text-right">العميل</th>
              <th className="p-3 text-right">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id as string} className="border-b">
                <td className="p-3">{c.contractNumber as string}</td>
                <td className="p-3">{c.type as string}</td>
                <td className="p-3">{(c.customer as { fullName?: string })?.fullName ?? '—'}</td>
                <td className="p-3">{c.status as string}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!contracts.length && <p className="p-6 text-center text-slate-500">لا توجد عقود</p>}
      </div>
    </AdminShell>
  );
}
