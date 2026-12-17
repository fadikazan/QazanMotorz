'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronDown, Menu, MessageCircle, Phone, User, X } from 'lucide-react';
import { footerNav, primaryNav, SITE, type NavGroup, type NavLink } from '@/lib/navigation';
import { LocaleCurrencySwitcher } from '@/components/locale-currency-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { Link } from '@/i18n/navigation';
import {
  DEFAULT_CATALOG_VISIBILITY,
  getCatalogVisibility,
  type CatalogVisibility,
} from '@/lib/api';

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

function NavDropdown({ group }: { group: NavGroup }) {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="flex items-center gap-1 whitespace-nowrap text-sm font-medium tracking-wide text-foreground transition hover:opacity-70"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {t(group.labelKey)}
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="glass-shade absolute top-full z-50 mt-2 min-w-[200px] rounded-xl py-2">
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-4 py-2.5 text-sm text-foreground hover:bg-foreground/5"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const t = useTranslations('nav');
  const tf = useTranslations('footer');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catalog, setCatalog] = useState<CatalogVisibility>(DEFAULT_CATALOG_VISIBILITY);

  useEffect(() => {
    void getCatalogVisibility().then(setCatalog);
  }, []);

  const navItems = useMemo(
    () =>
      primaryNav.filter((item) => {
        if (isGroup(item)) return true;
        if (item.href === '/inventory' && !catalog.cars) return false;
        if (item.href === '/plates' && !catalog.plates) return false;
        return true;
      }),
    [catalog.cars, catalog.plates],
  );

  return (
    <header className="glass-panel glass-flush sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3.5 sm:gap-4 sm:py-4">
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <LocaleCurrencySwitcher />
          </div>
          <a
            href={`tel:${SITE.phone.replace(/\s+/g, '')}`}
            className="hidden items-center gap-1.5 px-2 text-xs text-foreground/70 hover:text-foreground xl:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" />
            {SITE.phoneDisplay ?? SITE.phone}
          </a>
          <Link
            href="/account"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-foreground/5 sm:inline-flex"
          >
            <User className="h-4 w-4" />
            {t('login')}
          </Link>
          <ThemeToggle compact />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-foreground/30 text-foreground lg:hidden"
            aria-label={tf('menu')}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="mx-auto hidden max-w-[min(100%,46rem)] flex-nowrap items-center justify-center gap-x-0.5 lg:flex"
          aria-label={tf('mainNav')}
        >
          {navItems.map((item) =>
            isGroup(item) ? (
              <div key={item.labelKey} className="px-1">
                <NavDropdown group={item} />
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-lg px-2 py-1.5 text-[12.5px] font-medium tracking-wide text-foreground transition hover:bg-foreground/5 hover:text-accent xl:px-2.5 xl:text-[13px]"
              >
                {t(item.labelKey)}
              </Link>
            ),
          )}
        </nav>

        <Link href="/" className="ml-auto flex shrink-0 items-center" aria-label="Qazan Motors">
          <BrandLockup />
        </Link>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <div className="glass-panel absolute inset-y-0 end-0 flex w-[min(100%,22rem)] flex-col border-s border-accent/25 shadow-2xl">
            <div className="flex items-center justify-between border-b border-accent/15 px-3.5 py-3">
              <BrandLockup markClass="h-12" logoClass="h-7" />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label={tf('close')} className="text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-accent/15 px-3.5 py-2.5">
              <LocaleCurrencySwitcher compact />
              <ThemeToggle compact />
            </div>
            <nav className="flex-1 overflow-y-auto px-2.5 py-2">
              {navItems.map((item) =>
                isGroup(item) ? (
                  <div key={item.labelKey} className="mb-2">
                    <p className="mb-0.5 px-2.5 text-[10px] font-semibold tracking-wider text-foreground/50">
                      {t(item.labelKey)}
                    </p>
                    {item.items.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-2.5 py-2 text-[13px] text-foreground hover:bg-foreground/5"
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
                    className="block rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground hover:bg-foreground/5"
                  >
                    {t(item.labelKey)}
                  </Link>
                ),
              )}

              <div className="mx-1 mt-3 border-t border-accent/25 pt-3">
                <div className="mb-1.5 flex items-center gap-2 px-2">
                  <span className="h-px flex-1 bg-accent/30" aria-hidden />
                  <p className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                    {tf('legal')}
                  </p>
                  <span className="h-px flex-1 bg-accent/30" aria-hidden />
                </div>
                {footerNav.legal.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-2.5 py-2 text-[12.5px] text-foreground/90 hover:bg-foreground/5"
                  >
                    {t(link.labelKey)}
                  </Link>
                ))}
              </div>
            </nav>
            <div className="space-y-2 border-t border-accent/15 p-3">
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-full border border-foreground/35 py-2 text-[12.5px] font-medium text-foreground"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {tf('whatsapp')}
              </a>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="block rounded-full border border-foreground/30 py-2 text-center text-[12.5px] font-medium text-foreground"
              >
                {t('account')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
