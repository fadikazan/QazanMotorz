'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { createAppointment, createCustomer, getTenant } from '@/lib/api';

function BookingForm() {
  const params = useSearchParams();
  const carId = params.get('carId') ?? '';
  const [form, setForm] = useState({ fullName: '', phone: '', date: '', time: '10:00' });
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const tenant = await getTenant();
    const branchId = tenant.branches[0]?.id;
    if (!branchId || !carId) return;
    const customer = await createCustomer({ fullName: form.fullName, phone: form.phone });
    await createAppointment({
      carId,
      customerId: customer.id,
      branchId,
      scheduledAt: new Date(`${form.date}T${form.time}`).toISOString(),
    });
    setSent(true);
  }

  if (sent) return <p className="text-center text-green-600">تم حجز الموعد بنجاح!</p>;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">حجز موعد معاينة</h1>
      <input required placeholder="الاسم" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <input required placeholder="الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
      <button type="submit" className="w-full rounded-lg bg-primary py-3 text-white">تأكيد الحجز</button>
    </form>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">...</p>}>
      <BookingForm />
    </Suspense>
  );
}
