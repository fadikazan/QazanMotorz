'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import { Heart, Menu, MessageCircle, Moon, Phone, Sun, X } from 'lucide-react';
import { useSavedCars } from '@/lib/shortlist';
import { desktopNav, primaryNav, SITE, type NavLink, type NavGroup } from '@/lib/navigation';
import { LocaleCurrencySwitcher } from '@/components/locale-currency-switcher';
import { Link, usePathname } from '@/i18n/navigation';
import { OPEN_WA_EVENT } from '@/components/whatsapp-lead-capture';
import { BackChevron } from '@/components/back-chevron';
import { isHrefVisible } from '@/lib/site-sections';
import { getWaLeadCopy } from '@/lib/wa-lead-copy';
import type { CatalogVisibility } from '@/lib/api';

function isGroup(item: NavLink | NavGroup): item is NavGroup {
  return 'items' in item;
}

function BrandMark({ className = 'h-16 w-auto' }: { className?: string }) {
  return (
    <Image
      src="/brand/qazan-mark.png"
      alt=""
      width={128}
      height={156}
      className={`${className} brand-mark object-contain`}
      priority
    />
  );
}

function BrandLogo({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <Image
      src="/brand/qazan-logo.png"
      alt="Qazan Motors"
      width={233}
      height={72}
      className={`${className} object-contain`}
      priority
    />
  );
}

function BrandLockup({
  markClass = 'h-16 sm:h-[4.75rem]',
  logoClass = 'h-9 sm:h-11',
}: {
  markClass?: string;
  logoClass?: string;
}) {
  // اتجاه ثابت للعربية والإنجليزية: الصورة ثم اللوقو (من اليسار لليمين)
  return (
    <span className="brand-lockup flex items-center gap-2.5 sm:gap-3" dir="ltr">
      <BrandMark className={`${markClass} w-auto`} />
      <BrandLogo className={`${logoClass} w-auto`} />
    </span>
  );
}

function LightingSwitch({ initialNight }: { initialNight: boolean }) {
  const [night, setNight] = useState(initialNight);
  const isEn = useLocale() === 'en';
  const label = isEn ? 'Night lighting' : 'الإضاءة الليلية';
  const day = isEn ? 'Day lighting' : 'الإضاءة النهارية';

  function toggle() {
    const theme = night ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.cookie = `qazan-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
    setNight(!night);
  }

  return (
    <button type="button" className="lighting-switch" onClick={toggle}
      role="switch" aria-checked={night} aria-label={label} title={night ? day : label}>
      <span dir="ltr" aria-hidden="true">
        <Sun size={16} />
        <Moon size={15} />
      </span>
    </button>
  );
}

export function Header({ catalog, initialNight }: { catalog: CatalogVisibility; initialNight: boolean }) {
  const t = useTranslations('nav');
  const tf = useTranslations('footer');
  const waLabel = getWaLeadCopy(useLocale()).fabLabel;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const navItems = useMemo(
    () =>
      primaryNav.filter((item) => isGroup(item) || isHrefVisible(item.href, catalog)),
    [catalog],
  );

  return (
    <header className="glass-panel glass-flush sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4">
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <BackChevron />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-foreground/30 text-foreground transition hover:bg-foreground/5"
            aria-label={tf('menu')}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-green-500/60 text-green-400 transition hover:bg-green-500/10"
            aria-label={waLabel}
            onClick={() => window.dispatchEvent(new Event(OPEN_WA_EVENT))}
          >
            <MessageCircle className="h-5 w-5" />
          </button>
          <LightingSwitch initialNight={initialNight} />
          {catalog.cars && <SavedLink />}
        </div>

        <nav className="hidden items-center gap-1 xl:flex" aria-label={tf('menu')}>
          {desktopNav
            .filter((item) => isHrefVisible(item.href, catalog))
            .map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-[15px] font-semibold transition ${
                    active ? 'bg-accent/10 text-accent' : 'text-foreground/85 hover:bg-foreground/5 hover:text-foreground'
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              );
            })}
        </nav>

        <Link
          href="/"
          className="header-brand mr-auto flex min-w-0 items-center ltr:order-first"
          aria-label="Qazan Motors"
        >
          <BrandLockup markClass="h-12 sm:h-[4.75rem]" logoClass="h-7 sm:h-11" />
        </Link>
      </div>

      {mobileOpen &&
        // portal: backdrop-filter على الهيدر يحصر fixed داخله
        createPortal(
        <div className="fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="site-drawer absolute inset-y-0 end-0 flex w-[min(86%,20rem)] flex-col border-s border-accent/20 shadow-2xl">
            <div className="flex items-center justify-between border-b border-foreground/15 p-4">
              <BrandLockup markClass="h-14" logoClass="h-8" />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label={tf('close')} className="text-foreground">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex flex-col gap-3 border-b border-foreground/15 px-4 py-3">
              <LocaleCurrencySwitcher compact />
            </div>
            <nav className="flex-1 overflow-y-auto p-3">
              {navItems.map((item) =>
                isGroup(item) ? (
                  <div key={item.labelKey} className="mb-3">
                    <p className="mb-1 px-3 text-xs font-semibold tracking-wider text-foreground/50">{t(item.labelKey)}</p>
                    {item.items.filter((sub) => isHrefVisible(sub.href, catalog)).map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-foreground/5"
                      >
                        {t(sub.labelKey)}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-foreground/5"
                  >
                    {t(item.labelKey)}
                  </Link>
                ),
              )}
            </nav>
            <div className="space-y-2 border-t border-foreground/15 p-4">
              <a
                href={`tel:${SITE.phone.replace(/\s+/g, '')}`}
                className="flex items-center justify-center gap-2 py-2 text-sm text-foreground/75 hover:text-foreground"
                dir="ltr"
              >
                <Phone className="h-4 w-4" />
                {SITE.phoneDisplay ?? SITE.phone}
              </a>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="block rounded-full border border-foreground/30 py-3 text-center text-sm font-medium text-foreground"
              >
                {t('account')}
              </Link>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}

/** قلب المحفوظات — يظهر فقط عند وجود سيارات محفوظة */
function SavedLink() {
  const count = Object.keys(useSavedCars()).length;
  const t = useTranslations('nav');
  if (!count) return null;
  return (
    <Link
      href="/saved"
      aria-label={t('saved')}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-attention/50 text-attention"
    >
      <Heart className="h-5 w-5 fill-current" />
      <span className="absolute -end-1 -top-1 min-w-5 rounded-full bg-attention px-1 text-center text-[11px] font-bold leading-5 text-white">
        {count}
      </span>
    </Link>
  );
}
