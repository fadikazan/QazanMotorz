'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Phone, Mail, MapPin, MessageCircle, Instagram } from 'lucide-react';
import { footerNav, SITE } from '@/lib/navigation';
import { Link } from '@/i18n/navigation';
import { PaymentMethodsBadges } from '@/components/payment-methods-badges';
import { ONLINE_PAYMENTS_ENABLED } from '@/lib/demo-payments';
import { InstagramHandle } from '@/components/instagram-handle';

// تباعد الحروف يقطّع الخط العربي — يُطبّق على اللاتيني فقط
const heading =
  'mb-3 text-[13px] font-bold text-foreground sm:mb-4 sm:text-sm ltr:text-xs ltr:uppercase ltr:tracking-[0.2em]';
const list = 'space-y-2 text-[13px] leading-snug sm:space-y-2.5 sm:text-sm';

export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  return (
    <footer className="site-footer relative z-[1] mt-auto overflow-hidden bg-transparent text-foreground">
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-10 lg:grid-cols-4">
          <div className="col-span-2 lg:col-span-1">
            <div className="brand-lockup mb-3 flex items-center gap-3 sm:mb-4" dir="ltr">
              <Image
                src="/brand/qazan-mark.png"
                alt=""
                width={64}
                height={78}
                className="brand-mark h-14 w-auto object-contain sm:h-[4.5rem]"
              />
              <Image
                src="/brand/qazan-logo.png"
                alt="Qazan Motors"
                width={200}
                height={62}
                className="h-10 w-auto object-contain sm:h-12"
              />
            </div>
            <p className="text-[13px] leading-relaxed text-foreground/85 sm:text-sm">{t('tagline')}</p>
            <div className="mt-4 grid grid-cols-1 gap-2 text-[13px] text-foreground min-[380px]:grid-cols-2 sm:mt-5 sm:grid-cols-1 sm:gap-2.5 sm:text-sm">
              <a href={`tel:${SITE.phone}`} className="flex items-center gap-2 hover:opacity-70">
                <Phone className="h-4 w-4 shrink-0" /> <span dir="ltr">{SITE.phone}</span>
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-70"
              >
                <Instagram className="h-4 w-4 shrink-0" />
                <InstagramHandle badgeClassName="h-3.5 w-3.5" />
              </a>
              <a href={`mailto:${SITE.email}`} className="flex min-w-0 items-center gap-2 hover:opacity-70">
                <Mail className="h-4 w-4 shrink-0" /> <span className="truncate">{SITE.email}</span>
              </a>
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-70"
              >
                <MapPin className="h-4 w-4 shrink-0" /> {t('address')}
              </a>
            </div>
          </div>

          <div>
            <h4 className={heading}>{t('company')}</h4>
            <ul className={list}>
              {footerNav.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
            <h4 className={`${heading} mt-6`}>{t('legal')}</h4>
            <ul className={list}>
              {footerNav.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className={heading}>{t('services')}</h4>
            <ul className={list}>
              {footerNav.services.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:opacity-70">
                    {nav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <div className="flex flex-wrap gap-2">
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-foreground px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-soft sm:flex-none"
              >
                <Instagram className="h-4 w-4" />
                {t('instagram')}
              </a>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('whatsappPrefill'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-foreground px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-soft sm:flex-none"
              >
                <MessageCircle className="h-4 w-4" />
                {t('whatsapp')}
              </a>
            </div>
            {ONLINE_PAYMENTS_ENABLED && (
              <div className="mt-5 sm:mt-6">
                <p className="mb-2 text-xs font-bold text-foreground/55 ltr:text-[11px] ltr:uppercase ltr:tracking-[0.18em]">
                  {t('payments')}
                </p>
                <PaymentMethodsBadges compact />
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-accent/10 pt-5 text-center text-xs text-foreground/60 sm:mt-12 sm:pt-6">
          {t('rights')} © {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}
