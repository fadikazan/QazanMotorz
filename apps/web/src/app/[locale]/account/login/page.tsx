'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { loginUser } from '@/lib/api';

export default function AccountLoginPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const data = await loginUser(email, password);
      if (data.requires2fa) {
        setError('2FA required — use admin panel');
        return;
      }
      localStorage.setItem('qazan_token', data.accessToken);
      localStorage.setItem('qazan_user', JSON.stringify(data.user));
      router.push('/account');
    } catch {
      setError('فشل تسجيل الدخول');
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{t('loginTitle')}</h1>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-surface-soft p-6 shadow-sm">
        <input type="email" required placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border px-3 py-2.5" />
        <input type="password" required placeholder={t('password')} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border px-3 py-2.5" />
        <button type="submit" className="w-full rounded-lg border-2 border-ink bg-surface-soft py-3 font-medium text-ink">{t('login')}</button>
      </form>
      <p className="mt-4 text-center text-sm text-primary/55">
        {t('noAccount')}{' '}
        <Link href="/account/register" className="text-primary hover:underline">{t('register')}</Link>
      </p>
    </div>
  );
}
