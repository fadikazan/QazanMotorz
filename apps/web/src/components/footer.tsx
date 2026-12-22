'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Phone, Mail, MapPin, MessageCircle, Instagram } from 'lucide-react';
import { footerNav, SITE } from '@/lib/navigation';
import { Link } from '@/i18n/navigation';
import { PaymentMethodsBadges } from '@/components/payment-methods-badges';
import { ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';
import { isHrefVisible } from '@/lib/site-sections';
import type { CatalogVisibility } from '@/lib/api';

const iconLink =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 text-foreground/75 transition hover:border-accent/60 hover:text-accent';

export function Footer({ catalog }: { catalog: CatalogVisibility }) {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  const contacts = [
    { href: `tel:${SITE.phone}`, label: SITE.phone, icon: Phone },
    {
      href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('whatsappPrefill'))}`,
      label: t('whatsapp'),
      icon: MessageCircle,
      external: true,
    },
    { href: SITE.instagram, label: t('instagram'), icon: Instagram, external: true },
    { href: `mailto:${SITE.email}`, label: SITE.email, icon: Mail },
  ];

  const mainLinks = footerNav.main.filter((link) => isHrefVisible(link.href, catalog));

  return (
    <footer className="site-footer relative z-[1] mt-auto bg-transparent text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-start">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <span className="brand-lockup">
              <Image
                src="/brand/qazan-logo.png"
                alt="Qazan Motors"
                width={200}
                height={62}
                className="h-9 w-auto object-contain"
              />
            </span>
            <p className="max-w-xs text-xs leading-relaxed text-foreground/60">{t('tagline')}</p>
          </div>
          <div className="flex items-center gap-2">
            {contacts.map(({ href, label, icon: Icon, external }) => (
              <a
                key={href}
                href={href}
                aria-label={label}
                title={label}
                className={iconLink}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {mainLinks.length > 0 && (
        <nav className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-foreground/75 sm:justify-start">
          {mainLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-accent">
              {nav(link.labelKey)}
            </Link>
          ))}
        </nav>
        )}

        {catalog.showrooms && (
          <>
        <a
          href={SITE.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-1.5 text-xs text-foreground/55 transition hover:text-foreground sm:justify-start"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {t('address')}
        </a>
        <p className="mt-1 text-center text-xs text-foreground/45 sm:text-start">{t('hours')}</p>
          </>
        )}

        {ONLINE_PAYMENTS_ENABLED && (
          <div className="mt-5 flex justify-center sm:justify-start">
            <PaymentMethodsBadges compact />
          </div>
        )}

        <div className="mt-6 flex flex-col items-center gap-2 border-t border-foreground/10 pt-4 text-xs text-foreground/45 sm:flex-row sm:justify-between">
          <span>
            {t('rights')} © {new Date().getFullYear()}
          </span>
          <span className="flex gap-4">
            {footerNav.legal.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-foreground">
                {nav(link.labelKey)}
              </Link>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
