'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm text-slate-500">
        <div className="mb-4 flex justify-center gap-4">
          <Link href="/terms" className="hover:text-primary">الشروط</Link>
          <Link href="/privacy" className="hover:text-primary">الخصوصية</Link>
          <Link href="/faq" className="hover:text-primary">FAQ</Link>
        </div>
        {t('rights')} © {new Date().getFullYear()}
      </div>
    </footer>
  );
}
