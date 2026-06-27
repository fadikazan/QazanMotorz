'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { setup2fa, enable2fa } from '@/lib/api';

export default function SettingsPage() {
  const [secret, setSecret] = useState('');
  const [otpauth, setOtpauth] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  async function handleSetup() {
    const r = await setup2fa();
    setSecret(r.secret);
    setOtpauth(r.otpauth);
    setMsg('امسح الرمز في تطبيق المصادقة ثم أدخل الكود');
  }

  async function handleEnable(e: React.FormEvent) {
    e.preventDefault();
    await enable2fa(code);
    setMsg('تم تفعيل المصادقة الثنائية');
  }

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">الإعدادات</h1>
      <div className="max-w-lg rounded-xl border bg-white p-6">
        <h2 className="mb-4 font-semibold">المصادقة الثنائية (2FA)</h2>
        {msg && <p className="mb-4 text-sm text-green-600">{msg}</p>}
        {!secret && (
          <button type="button" onClick={handleSetup} className="rounded bg-primary px-4 py-2 text-white">
            إعداد 2FA
          </button>
        )}
        {otpauth && (
          <p className="mb-2 break-all text-xs text-slate-500">{otpauth}</p>
        )}
        {secret && (
          <form onSubmit={handleEnable} className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" className="rounded border px-3 py-2" />
            <button type="submit" className="rounded bg-primary px-4 py-2 text-white">تفعيل</button>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
