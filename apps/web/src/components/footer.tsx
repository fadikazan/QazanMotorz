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
    <footer className="site-footer relative z-[1] mt-auto overflow-hidden bg-transparent text-foreground">
      <div className="relative mx-auto max-w-7xl px-4 py-9 sm:py-14">
        <div className="grid gap-7 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
          <div>
            <div className="brand-lockup mb-3 flex items-center gap-2.5 sm:mb-4 sm:gap-3" dir="ltr">
              <Image
                src="/brand/qazan-mark.png"
                alt=""
                width={128}
                height={156}
                className="brand-mark h-14 w-auto object-contain sm:h-[4.5rem]"
                sizes="(max-width: 640px) 56px, 72px"
              />
              <Image
                src="/brand/qazan-logo.png"
                alt="Qazan Motors"
                width={400}
                height={124}
                className="h-9 w-auto object-contain sm:h-12"
                sizes="(max-width: 640px) 140px, 200px"
              />
            </div>
            <p className="text-[12.5px] leading-relaxed text-foreground/85 sm:text-sm">{t('tagline')}</p>
            <div className="mt-4 space-y-2 text-[12.5px] text-foreground sm:mt-5 sm:space-y-2.5 sm:text-sm">
              <a href={`tel:${SITE.phone}`} className="flex items-center gap-2 hover:opacity-70">
                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:opacity-70">
                <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {SITE.email}
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-70"
              >
                <Instagram className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <InstagramHandle badgeClassName="h-3.5 w-3.5" />
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {t('address')}
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/70 sm:mb-4 sm:text-xs sm:tracking-[0.2em] sm:text-foreground">
              {t('company')}
            </h4>
            <ul className="space-y-1.5 text-[12.5px] sm:space-y-2.5 sm:text-sm">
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
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/70 sm:mb-4 sm:text-xs sm:tracking-[0.2em] sm:text-foreground">
              {t('services')}
            </h4>
            <ul className="space-y-1.5 text-[12.5px] sm:space-y-2.5 sm:text-sm">
              {footerNav.services.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* فصل واضح لقسم تواصل وقانوني — خاصة على الهاتف */}
          <div className="max-lg:mt-1 max-lg:rounded-2xl max-lg:border max-lg:border-accent/25 max-lg:bg-black/20 max-lg:p-4 max-lg:backdrop-blur-md max-lg:[-webkit-backdrop-filter:blur(12px)] sm:max-lg:p-5 lg:mt-0">
            <div className="mb-3 flex items-center gap-3 sm:mb-4 lg:block">
              <span className="hidden h-px flex-1 bg-accent/30 max-lg:block" aria-hidden />
              <h4 className="shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.2em] lg:text-foreground">
                {t('legal')}
              </h4>
              <span className="hidden h-px flex-1 bg-accent/30 max-lg:block" aria-hidden />
            </div>
            <ul className="mb-4 space-y-1.5 text-[12.5px] sm:mb-6 sm:space-y-2.5 sm:text-sm">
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
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('whatsappPrefill'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/80 px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-surface-soft sm:gap-2 sm:border-2 sm:border-foreground sm:px-4 sm:py-2 sm:text-sm"
              >
                <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {t('whatsapp')}
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/80 px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-surface-soft sm:gap-2 sm:border-2 sm:border-foreground sm:px-4 sm:py-2 sm:text-sm"
              >
                <Instagram className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {t('instagram')}
              </a>
            </div>
            <div className="mt-4 sm:mt-6">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground/55 sm:text-[11px] sm:tracking-[0.18em]">
                {t('payments')}
              </p>
              <PaymentMethodsBadges compact />
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-accent/10 pt-4 text-center text-[11px] tracking-wide text-foreground/60 sm:mt-12 sm:pt-6 sm:text-xs">
          {t('rights')} © {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}
