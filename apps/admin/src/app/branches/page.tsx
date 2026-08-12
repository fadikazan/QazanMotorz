'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** إعادة توجيه قديمة — المعارض صارت ضمن صفحة الشركاء */
export default function BranchesAdminPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/partners?tab=showrooms');
  }, [router]);
  return (
    <p className="p-8 text-sm text-slate-500" dir="rtl">
      جاري التحويل إلى المعارض والشركاء…
    </p>
  );
}
