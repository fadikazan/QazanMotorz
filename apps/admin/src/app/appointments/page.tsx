'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** توجيه قديم → شاشة المتابعة والمواعيد الموحّدة */
export default function AppointmentsRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/follow-up');
  }, [router]);
  return <p className="p-10 text-center text-slate-500">جاري التحويل إلى المتابعة والمواعيد…</p>;
}
