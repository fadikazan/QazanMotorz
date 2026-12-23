'use client';

import { FadiCard } from '@/components/fadi-card';
import { useLighting } from '@/components/use-lighting';
import Image from 'next/image';
import { BrandLogo } from '@/components/brand-logo';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import {
  BadgeCheck, Calculator, Car, ClipboardList, Columns2, CreditCard, Heart, Info,
  Menu, MessageCircle, Phone, Store, Tag, X, Zap,
} from 'lucide-react';
import { useSavedCars } from '@/lib/shortlist';
import { primaryNav, SITE } from '@/lib/navigation';
import { LocaleCurrencySwitcher } from '@/components/locale-currency-switcher';
import { Link, usePathname } from '@/i18n/navigation';
import { OPEN_WA_EVENT } from '@/components/whatsapp-lead-capture';
import { BackChevron } from '@/components/back-chevron';
import { isHrefVisible } from '@/lib/site-sections';
import { getWaLeadCopy } from '@/lib/wa-lead-copy';
import type { CatalogVisibility } from '@/lib/api';

const menuIcons = {
  cars: Car, financing: Calculator, sellCar: Tag, about: Info, compare: Columns2,
  saved: Heart, sold: BadgeCheck, plates: CreditCard, valuation: ClipboardList,
  charging: Zap, wholesale: Store,
};

function BrandLockup({ onHome }: { onHome?: () => void }) {
  return (
    <span
      dir="ltr"
      className={`brand-lockup grid min-w-0 max-w-full grid-cols-[30%_1fr] items-center gap-0.5 ${
        onHome
          ? 'w-48 rounded-2xl py-1 pl-1 pr-2.5'
          : 'header-glass w-40 rounded-full py-0.5 pl-1.5 pr-3.5 sm:w-60 sm:py-1 sm:pl-2.5 sm:pr-5'
      }`}
    >
      <FadiCard className="w-full" />
      <Link href="/" onClick={onHome} className="flex min-h-10 min-w-0 items-center" aria-label="Qazan Motors">
        {/* شريط القائمة أسود دائماً، أما كبسولة الترويسة فزجاجها فاتح نهاراً */}
        {onHome ? (
          <Image src="/brand/qazan-logo.png" alt="Qazan Motors" width={912} height={297} className="h-auto w-full" />
        ) : (
          <BrandLogo priority className="h-auto w-full" />
        )}
      </Link>
    </span>
  );
}

function LightingSwitch({ night, toggle }: { night: boolean; toggle: () => void }) {
  const isEn = useLocale() === 'en';
  const turnOn = isEn ? 'Switch to day mode' : 'تشغيل اللمبة والوضع النهاري';
  const turnOff = isEn ? 'Switch to night mode' : 'إطفاء اللمبة والوضع الليلي';

  return (
    <button
      type="button"
      className="lighting-switch"
      onClick={toggle}
      role="switch"
      aria-checked={!night}
      aria-label={isEn ? 'Day lighting' : 'الإضاءة النهارية'}
      title={night ? turnOn : turnOff}
    >
      <span aria-hidden="true" className="header-glass">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor"
          strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path className="bulb-rays" d="M16 1.5v2.2M6.8 5.1l1.6 1.6M25.2 5.1l-1.6 1.6M2.8 14H5m22 0h2.2M5.6 22.5l1.8-1.4m17.2 0 1.8 1.4" />
          <path className="bulb-glass" d="M12.6 23c0-3.1-4.1-4.5-4.1-9.2a7.5 7.5 0 0 1 15 0c0 4.7-4.1 6.1-4.1 9.2Z" />
          <path className="bulb-filament" d="M16 22.8v-6.5l-2.7-2.7m2.7 2.7 2.7-2.7" />
          <path d="M12.9 26h6.2m-5 2.9h3.8" />
        </svg>
      </span>
    </button>
  );
}

export function Header({ catalog, initialNight, initialAuto }: { catalog: CatalogVisibility; initialNight: boolean; initialAuto: boolean }) {
  const t = useTranslations('nav');
  const tf = useTranslations('footer');
  const waLabel = getWaLeadCopy(useLocale()).fabLabel;
  const pathname = usePathname();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const isEn = useLocale() === 'en';
  const { auto, night, sunset, choose } = useLighting(initialNight, initialAuto);

  useEffect(() => {
    const dialog = menu.current;
    if (!menuOpen || !dialog) return;
    const button = trigger.current;
    dialog.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = prev;
      button?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const navItems = primaryNav.filter((item) => isHrefVisible(item.href, catalog));

  return (
    <header className="site-header pointer-events-none sticky top-0 z-50 print:hidden">
      <div className="mx-auto flex h-(--header-h) max-w-7xl items-center gap-2 px-3 max-[400px]:gap-1 max-[400px]:px-2 sm:gap-4 sm:px-4">
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2 max-[400px]:gap-1 max-[400px]:[&>.h-10]:size-8">
          <BackChevron />
          <button
            type="button"
            className="header-glass inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition"
            ref={trigger}
            aria-label={tf('menu')}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="header-glass header-whatsapp inline-flex h-10 w-10 items-center justify-center rounded-full transition"
            aria-label={waLabel}
            onClick={() => window.dispatchEvent(new Event(OPEN_WA_EVENT))}
          >
            <MessageCircle className="h-5 w-5" />
          </button>
          <LightingSwitch night={night} toggle={() => choose(night ? 'light' : 'dark')} />
          {catalog.cars && <SavedLink />}
        </div>

        <div className="header-brand pointer-events-auto mr-auto flex min-w-0 items-center ltr:order-first">
          <BrandLockup />
        </div>
      </div>

      {menuOpen &&
        createPortal(
          <dialog
            ref={menu}
            aria-label={tf('menu')}
            onCancel={() => setMenuOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) setMenuOpen(false);
            }}
            className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/50 backdrop:backdrop-blur-sm"
          >
            <div className="site-drawer absolute inset-y-0 right-0 flex w-[min(90%,21rem)] flex-col overflow-y-auto overscroll-contain border-l border-accent/20 shadow-2xl">
              <div className="flex shrink-0 items-center justify-between bg-[#000] px-4 py-3" dir="ltr">
                <BrandLockup onHome={() => setMenuOpen(false)} />
                <button type="button" onClick={() => setMenuOpen(false)} aria-label={tf('close')}
                  className="grid size-10 place-items-center rounded-full border border-white/30 text-white hover:bg-white/10">
                  <X className="size-5" />
                </button>
              </div>
              <nav aria-label={tf('menu')} className="flex-1 p-3">
                {navItems.map((item) => {
                  const Icon = menuIcons[item.labelKey];
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-accent/5 aria-[current=page]:bg-accent/10 aria-[current=page]:text-accent"
                    >
                      <Icon size={18} className="shrink-0 text-accent" aria-hidden />
                      {t(item.labelKey)}
                    </Link>
                  );
                })}
              </nav>
              <div className="flex flex-col gap-3 border-t border-foreground/15 px-4 py-3">
                <LocaleCurrencySwitcher compact />
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-accent/30 p-3 text-sm">
                  <span>{isEn ? 'Amman sunset mode' : 'وضع غروب عمّان'}
                    <small className="block text-foreground/70">{isEn ? 'Automatic · sunset ' : 'تلقائي · الغروب '}{sunset}</small>
                  </span>
                  <input type="checkbox" checked={auto} className="size-5 accent-accent"
                    onChange={() => choose(auto ? (night ? 'dark' : 'light') : 'auto')} />
                </label>
              </div>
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
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full border border-foreground/30 py-3 text-center text-sm font-medium text-foreground"
                >
                  {t('account')}
                </Link>
              </div>
            </div>
          </dialog>,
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
      className="header-glass relative inline-flex h-10 w-10 items-center justify-center rounded-full text-attention"
    >
      <Heart className="h-5 w-5 fill-current" />
      <span className="absolute -end-1 -top-1 min-w-5 rounded-full bg-attention px-1 text-center text-[11px] font-bold leading-5 text-black">
        {count}
      </span>
    </Link>
  );
}
