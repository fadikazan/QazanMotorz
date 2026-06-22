'use client';

import { useState } from 'react';

export default function ValuationPage() {
  const [form, setForm] = useState({ make: '', model: '', year: 2020, mileage: 50000 });
  const [estimate, setEstimate] = useState<number | null>(null);

  function handleEstimate(e: React.FormEvent) {
    e.preventDefault();
    const base = 12000;
    const ageFactor = Math.max(0.5, 1 - (2026 - form.year) * 0.08);
    const mileageFactor = Math.max(0.6, 1 - form.mileage / 200000);
    setEstimate(Math.round(base * ageFactor * mileageFactor));
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">تقييم السيارة</h1>
      <p className="mb-6 text-sm text-slate-500">تقدير أولي — للحصول على سعر دقيق تواصل معنا</p>
      <form onSubmit={handleEstimate} className="space-y-4">
        <input required placeholder="الشركة المصنعة" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <input required placeholder="الموديل" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <input required type="number" placeholder="سنة الصنع" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2" />
        <input required type="number" placeholder="الممشى (km)" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2" />
        <button type="submit" className="w-full rounded-lg bg-primary py-3 text-white">احسب التقدير</button>
      </form>
      {estimate !== null && (
        <div className="mt-6 rounded-xl bg-primary/5 p-6 text-center">
          <p className="text-sm text-slate-600">التقدير التقريبي</p>
          <p className="text-3xl font-bold text-primary">{estimate.toLocaleString()} JOD</p>
        </div>
      )}
    </div>
  );
}
