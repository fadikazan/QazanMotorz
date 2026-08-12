'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, FileText } from 'lucide-react';

export default function AccountPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('qazan_user');
    if (raw) {
      setUser(JSON.parse(raw));
    } else {
      router.replace('/account/login');
    }
  }, [router]);

  function logout() {
    localStorage.removeItem('qazan_token');
    localStorage.removeItem('qazan_user');
    setUser(null);
    router.replace('/account/login');
  }

  if (!user) {
    return <div className="py-20 text-center text-primary/45">...</div>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="text-primary/55">{t('welcome')}، {user.fullName}</p>
        </div>
        <button type="button" onClick={logout} className="text-sm text-red-600 hover:underline">{t('logout')}</button>
      </div>
      <div className="space-y-3">
        <Link href="/booking" className="flex items-center gap-3 rounded-xl border bg-surface-soft p-4 shadow-sm hover:border-primary">
          <Calendar className="h-5 w-5 text-primary" />
          <span>{t('myAppointments')}</span>
        </Link>
        <Link href="/financing/apply" className="flex items-center gap-3 rounded-xl border bg-surface-soft p-4 shadow-sm hover:border-primary">
          <FileText className="h-5 w-5 text-primary" />
          <span>{t('myRequests')}</span>
        </Link>
      </div>
    </div>
  );
}
