'use client';

import { useState } from 'react';
import { createCustomer, createLead } from '@/lib/api';

export default function SellPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', notes: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const customer = await createCustomer(form);
    await createLead({ customerId: customer.id });
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-green-600">تم استلام طلبك!</h1>
        <p className="mt-2 text-slate-600">سيتواصل معك فريقنا قريباً</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">بيع سيارتك معنا</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required placeholder="الاسم" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <input required placeholder="الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <input placeholder="البريد" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <textarea placeholder="تفاصيل السيارة" rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
        <button type="submit" className="w-full rounded-lg bg-primary py-3 font-medium text-white">إرسال</button>
      </form>
    </div>
  );
}
