'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Calculator, Car } from 'lucide-react';

const intents = [
  {
    key: 'buy',
    href: '/inventory',
    icon: Car,
    tone: 'bg-surface-soft text-ink border border-ink/20',
    iconBg: 'border border-ink/20 bg-surface text-ink',
  },
  {
    key: 'finance',
    href: '/financing',
    icon: Calculator,
    tone: 'bg-surface-soft text-ink border border-accent/25',
    iconBg: 'border border-ink/20 bg-surface text-ink',
  },
] as const;

export function IntentCards() {
  const t = useTranslations('home');

  return (
    <section className="border-b border-accent/20 bg-surface-soft py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-ink">{t('intentTitle')}</h2>
          <p className="mt-2 text-sm text-primary/55">{t('intentSubtitle')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {intents.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`group flex flex-col rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${item.tone}`}
            >
              <span className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg}`}>
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-bold text-ink">{t(`intent_${item.key}_title`)}</h3>
              <p className="mt-1 flex-1 text-sm text-ink/65">{t(`intent_${item.key}_desc`)}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink">
                {t('intentCta')}
                <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
