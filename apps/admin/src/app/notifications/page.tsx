'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/sidebar';
import { getNotifications, sendNotification } from '@/lib/api';

export default function NotificationsPage() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [form, setForm] = useState({ channel: 'inapp', templateKey: 'manual', eventType: 'manual', message: '' });

  function reload() {
    getNotifications().then((r) => setItems(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { reload(); }, []);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    await sendNotification({ ...form, payload: { message: form.message } });
    setForm({ ...form, message: '' });
    reload();
  }

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">الإشعارات</h1>
      <form onSubmit={handleSend} className="mb-6 flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} className="rounded border px-3 py-2">
          <option value="inapp">In-App</option>
          <option value="sms">SMS</option>
          <option value="email">Email</option>
          <option value="whatsapp">WhatsApp</option>
        </select>
        <input value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="الرسالة" className="min-w-[200px] flex-1 rounded border px-3 py-2" />
        <button type="submit" className="rounded bg-primary px-4 py-2 text-white">إرسال</button>
      </form>
      <div className="space-y-2">
        {items.map((n) => (
          <div key={n.id as string} className="rounded-lg border bg-white p-3 text-sm">
            <span className="font-medium">{n.channel as string}</span>
            <span className="mx-2 text-slate-400">·</span>
            <span>{n.eventType as string}</span>
            <span className="mx-2 text-slate-400">·</span>
            <span className={n.status === 'sent' ? 'text-green-600' : 'text-amber-600'}>{n.status as string}</span>
            <span className="mx-2 text-slate-400">·</span>
            <span className="text-slate-500">
              {new Date(n.createdAt as string).toLocaleString('ar-JO', { dateStyle: 'medium', timeStyle: 'short' })}
            </span>
            {typeof (n.payload as { message?: unknown })?.message === 'string' && (
              <p className="mt-1 text-slate-700">{(n.payload as { message: string }).message}</p>
            )}
            {n.eventType === 'new_lead' && (
              <Link href="/requests" className="mt-1 inline-block text-xs font-semibold text-primary hover:underline">
                فتح في صندوق الطلبات
              </Link>
            )}
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
