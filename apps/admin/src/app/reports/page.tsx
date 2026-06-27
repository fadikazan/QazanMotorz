'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AdminShell } from '@/components/sidebar';
import { getReport } from '@/lib/api';

const COLORS = ['#1e40af', '#059669', '#d97706', '#dc2626'];

export default function ReportsPage() {
  const [sales, setSales] = useState<Record<string, unknown> | null>(null);
  const [inventory, setInventory] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    getReport('sales').then(setSales).catch(() => {});
    getReport('inventory').then(setInventory).catch(() => {});
  }, []);

  const salesChart = sales
    ? [{ name: 'مباع', value: Number(sales.soldCars ?? 0) }]
    : [];

  const revenueChart = sales
    ? [{ name: 'إيرادات', value: Number(sales.totalRevenue ?? 0) }]
    : [];

  const statusChart = inventory
    ? ((inventory.byStatus as Array<{ status: string; _count: number }>) ?? []).map((r) => ({
        name: r.status,
        value: r._count,
      }))
    : [];

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">التقارير</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-4 font-semibold">المبيعات</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueChart}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#1e40af" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-4 font-semibold">المخزون حسب الحالة</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusChart.length ? statusChart : salesChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {(statusChart.length ? statusChart : salesChart).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminShell>
  );
}
