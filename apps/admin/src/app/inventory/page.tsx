'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getCarsAdmin } from '@/lib/api';

export default function InventoryAdminPage() {
  const [cars, setCars] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getCarsAdmin({ limit: '50', status: 'all' })
      .then((r) => setCars(r.data as Array<Record<string, unknown>>))
      .catch(() => setCars([]));
  }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">إدارة المخزون</h1>
      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3 text-right">الرمز</th>
              <th className="p-3 text-right">السيارة</th>
              <th className="p-3 text-right">السعر</th>
              <th className="p-3 text-right">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car.id as string} className="border-b">
                <td className="p-3">{car.internalCode as string}</td>
                <td className="p-3">{car.title as string}</td>
                <td className="p-3">{car.cashPrice as number} {car.currency as string}</td>
                <td className="p-3">
                  <span className="rounded-full bg-blue-100 px-2 py-1 text-xs">{car.status as string}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!cars.length && <p className="p-6 text-center text-slate-500">لا توجد سيارات أو يلزم تسجيل الدخول</p>}
      </div>
    </AdminShell>
  );
}
