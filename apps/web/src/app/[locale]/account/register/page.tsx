'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { registerUser } from '@/lib/api';

export default function AccountRegisterPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const data = await registerUser(form);
      localStorage.setItem('qazan_token', data.accessToken);
      localStorage.setItem('qazan_user', JSON.stringify(data.user));
      router.push('/account');
    } catch {
      setError('فشل التسجيل — ربما البريد مستخدم');
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{t('registerTitle')}</h1>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-surface-soft p-6 shadow-sm">
        <input required placeholder={t('fullName')} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border px-3 py-2.5" />
        <input required type="email" placeholder={t('email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border px-3 py-2.5" />
        <input type="tel" dir="ltr" placeholder="الهاتف (07XXXXXXXX)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border px-3 py-2.5" />
        <input required type="password" minLength={8} placeholder={t('password')} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border px-3 py-2.5" />
        <button type="submit" className="w-full rounded-lg border-2 border-ink bg-surface-soft py-3 font-medium text-ink">{t('register')}</button>
      </form>
      <p className="mt-4 text-center text-sm text-primary/55">
        {t('hasAccount')}{' '}
        <Link href="/account/login" className="text-primary hover:underline">{t('login')}</Link>
      </p>
    </div>
  );
}
