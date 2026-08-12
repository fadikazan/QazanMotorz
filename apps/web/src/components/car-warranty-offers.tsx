'use client';

import { BadgeCheck } from 'lucide-react';
import { Money } from '@/components/money';
import { PartnerBrandCard } from '@/components/partner-brand-card';
import { resolvePartnerBrandTheme } from '@/lib/partner-brand-themes';

export type CarWarrantyOffer = {
  companyId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
  details?: string | null;
  detailsEn?: string | null;
  price: number;
};

type Props = {
  isEn: boolean;
  currency: string;
  offers: CarWarrantyOffer[];
};

/** كفالة مرخّصة — للسيارات الحرة فقط */
export function CarWarrantyOffers({ isEn, currency, offers }: Props) {
  if (!offers.length) return null;

  return (
    <section className="mt-5 overflow-hidden rounded-3xl border border-orange-400/20 bg-gradient-to-b from-orange-500/10 to-surface p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-2xl bg-orange-500/15 p-2.5 text-orange-300 ring-1 ring-orange-400/25">
          <BadgeCheck className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground">
            {isEn ? 'Licensed vehicle warranty' : 'كفالة السيارات المرخّصة'}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-foreground/55">
            {isEn
              ? 'Available for free-zone cars — price is specific to this vehicle.'
              : 'متاحة للسيارات الحرة — السعر خاص بهذه السيارة.'}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {offers.map((o) => {
          const blurb = isEn
            ? o.detailsEn || o.descriptionEn || o.details || o.description
            : o.details || o.description;
          const name = isEn ? o.nameEn : o.nameAr;
          const theme = resolvePartnerBrandTheme(o.slug, o.nameAr, o.nameEn, 'default-orange');

          return (
            <PartnerBrandCard
              key={o.companyId}
              theme={theme}
              logoUrl={o.logoUrl}
              logoAlt={name}
              href={o.website}
              title={name}
              subtitle={blurb}
            >
              <div className="mt-4 flex items-end justify-between border-t border-white/15 pt-3">
                <p className={`text-[11px] font-medium ${theme.muted}`}>
                  {isEn ? 'Warranty from' : 'الكفالة من'}
                </p>
                <p className={`text-lg font-black tracking-tight ${theme.accent}`}>
                  <Money amount={o.price} baseCurrency={currency} />
                </p>
              </div>
            </PartnerBrandCard>
          );
        })}
      </div>
    </section>
  );
}
