'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CAR_BRANDS, brandInventoryHref, type CarBrand } from '@/lib/car-brands';

export function BrandLogoStrip() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const scroller = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);

  const featured = CAR_BRANDS.filter((b) => b.featured);
  const extra = CAR_BRANDS.filter((b) => !b.featured);
  const visible: CarBrand[] = showAll ? CAR_BRANDS : featured;

  function scroll(dir: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const delta = Math.min(360, el.clientWidth * 0.7) * dir;
    el.scrollBy({ left: isEn ? delta : -delta, behavior: 'smooth' });
  }

  return (
    <section className="border-y border-accent/15 bg-muted/40 py-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-foreground md:text-xl">
            {isEn ? 'Browse by car brand' : 'تصفّح بحسب ماركة السيارة'}
          </h2>
          <Link
            href="/inventory"
            className="text-sm font-semibold text-accent hover:opacity-80"
          >
            {isEn ? 'All inventory' : 'كل المخزون'}
          </Link>
        </div>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-surface text-foreground transition hover:border-accent hover:text-accent sm:inline-flex"
            aria-label={isEn ? 'Previous' : 'السابق'}
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div
            ref={scroller}
            className="flex flex-1 gap-3 overflow-x-auto scroll-smooth pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {visible.map((brand) => (
              <Link
                key={brand.id}
                href={brandInventoryHref(brand.make)}
                className="group flex w-[8.25rem] shrink-0 flex-col items-center gap-2 rounded-2xl border border-accent/20 bg-surface-soft p-3 transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_0_24px_-8px_rgba(61,231,255,0.45)]"
                title={isEn ? brand.nameEn : brand.nameAr}
              >
                <span className="relative flex h-16 w-full items-center justify-center overflow-hidden rounded-xl bg-[#f4f6f8] p-2 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]">
                  <Image
                    src={brand.logo}
                    alt={brand.nameEn}
                    width={160}
                    height={64}
                    unoptimized
                    className="h-12 w-auto max-w-full object-contain"
                  />
                </span>
                <span className="truncate text-center text-[11px] font-semibold text-foreground/80 group-hover:text-accent">
                  {isEn ? brand.nameEn : brand.nameAr}
                </span>
              </Link>
            ))}

            {!showAll && extra.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="flex w-[8.25rem] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-3 text-accent transition hover:bg-accent/10"
              >
                <span className="text-2xl font-bold">+</span>
                <span className="text-[11px] font-bold">{isEn ? 'More' : 'المزيد'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => scroll(1)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-surface text-foreground transition hover:border-accent hover:text-accent sm:inline-flex"
            aria-label={isEn ? 'Next' : 'التالي'}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
