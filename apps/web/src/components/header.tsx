'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Car, Menu } from 'lucide-react';

export function Header() {
  const t = useTranslations('nav');

  const links = [
    { href: '/', label: t('home') },
    { href: '/inventory', label: t('inventory') },
    { href: '/financing', label: t('financing') },
    { href: '/services', label: t('services') },
    { href: '/sell', label: t('sell') },
    { href: '/wholesale', label: t('wholesale') },
    { href: '/wholesale/portal', label: 'B2B' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary">
          <Car className="h-7 w-7" />
          <span>Qazan Motors</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button className="md:hidden" aria-label="Menu">
          <Menu className="h-6 w-6" />
        </button>
      </div>
    </header>
  );
}
