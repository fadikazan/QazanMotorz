'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Phone, Mail, MapPin, MessageCircle, Instagram } from 'lucide-react';
import { footerNav, SITE } from '@/lib/navigation';
import { Link } from '@/i18n/navigation';
import { PaymentMethodsBadges } from '@/components/payment-methods-badges';
import { InstagramHandle } from '@/components/instagram-handle';

export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  return (
    <footer className="glass-panel glass-flush relative z-[1] mt-auto overflow-hidden text-foreground">
      <div className="relative mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3" dir="ltr">
              <Image
                src="/brand/qazan-mark.png"
                alt=""
                width={64}
                height={78}
                className="brand-mark h-[4.5rem] w-auto object-contain"
              />
              <Image
                src="/brand/qazan-logo.png"
                alt="Qazan Motors"
                width={200}
                height={62}
                className="brand-logo-on-dark h-12 w-auto object-contain"
              />
              <Image
                src="/brand/qazan-logo-black.png"
                alt=""
                width={200}
                height={62}
                className="brand-logo-on-light h-12 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-foreground/85">{t('tagline')}</p>
            <div className="mt-5 space-y-2.5 text-sm text-foreground">
              <a href={`tel:${SITE.phone}`} className="flex items-center gap-2 hover:opacity-70">
                <Phone className="h-4 w-4" /> {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:opacity-70">
                <Mail className="h-4 w-4" /> {SITE.email}
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-70"
              >
                <Instagram className="h-4 w-4" />
                <InstagramHandle badgeClassName="h-3.5 w-3.5" />
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {t('address')}
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              {t('company')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerNav.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              {t('services')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerNav.services.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-foreground">
              {t('legal')}
            </h4>
            <ul className="mb-6 space-y-2.5 text-sm">
              {footerNav.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-foreground px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-soft"
              >
                <Instagram className="h-4 w-4" />
                {t('instagram')}
              </a>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('whatsappPrefill'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-foreground px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-soft"
              >
                <MessageCircle className="h-4 w-4" />
                {t('whatsapp')}
              </a>
            </div>
            <div className="mt-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/55">
                {t('payments')}
              </p>
              <PaymentMethodsBadges compact />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-accent/10 pt-6 text-center text-xs tracking-wide text-foreground/60">
          {t('rights')} © {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}
