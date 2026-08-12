'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Car, CreditCard, RefreshCw, Sparkles, Truck, Zap } from 'lucide-react';

const cats = [
  { href: '/inventory?bodyType=sedan', labelKey: 'catSedan', Icon: Car },
  { href: '/inventory?bodyType=suv', labelKey: 'catSuv', Icon: Truck },
  { href: '/inventory?condition=new', labelKey: 'catNew', Icon: Sparkles },
  { href: '/inventory?condition=used', labelKey: 'catUsed', Icon: RefreshCw },
  { href: '/financing', labelKey: 'catFinance', Icon: CreditCard },
  { href: '/charging', labelKey: 'catCharging', Icon: Zap },
] as const;

export function QuickCategories() {
  const home = useTranslations('home');

  return (
    <section className="border-b border-accent/20 bg-muted py-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex gap-3 overflow-x-auto pb-1">
          {cats.map(({ href, labelKey, Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-accent/25 bg-surface-soft px-4 py-2.5 text-sm font-medium text-primary/80 shadow-sm transition hover:border-primary hover:text-primary"
            >
              <Icon className="h-4 w-4 text-primary" />
              {home(labelKey)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
