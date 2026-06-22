'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createCustomer, createFinancingRequest } from '@/lib/api';

function ApplyForm() {
  const params = useSearchParams();
  const carId = params.get('carId') ?? '';
  const carValue = Number(params.get('carValue')) || 15000;
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    downPayment: Math.round(carValue * 0.2),
    months: 48,
    monthlyIncome: 1500,
  });
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!carId) return;
    const customer = await createCustomer({ fullName: form.fullName, phone: form.phone });
    await createFinancingRequest({
      customerId: customer.id,
      carId,
      carValue,
      downPayment: form.downPayment,
      months: form.months,
      monthlyIncome: form.monthlyIncome,
    });
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-green-600">تم إرسال طلب التمويل!</h1>
        <p className="mt-2 text-slate-600">سنتواصل معك خلال 24 ساعة</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">طلب تقسيط</h1>
      <p className="text-sm text-slate-500">قيمة السيارة: {carValue.toLocaleString()} JOD</p>
      <input required placeholder="الاسم" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <input required placeholder="الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <input required type="number" placeholder="الدفعة الأولى" value={form.downPayment} onChange={(e) => setForm({ ...form, downPayment: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2" />
      <select value={form.months} onChange={(e) => setForm({ ...form, months: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2">
        {[12, 24, 36, 48, 60].map((m) => (
          <option key={m} value={m}>{m} شهر</option>
        ))}
      </select>
      <input required type="number" placeholder="الدخل الشهري" value={form.monthlyIncome} onChange={(e) => setForm({ ...form, monthlyIncome: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2" />
      <button type="submit" className="w-full rounded-lg bg-primary py-3 text-white">إرسال الطلب</button>
    </form>
  );
}

export default function FinancingApplyPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">...</p>}>
      <ApplyForm />
    </Suspense>
  );
}
