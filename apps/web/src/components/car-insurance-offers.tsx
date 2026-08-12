'use client';

import { ShieldCheck } from 'lucide-react';
import { Money } from '@/components/money';
import { PartnerBrandCard } from '@/components/partner-brand-card';
import { resolvePartnerBrandTheme } from '@/lib/partner-brand-themes';

export type CarInsuranceOffer = {
  companyId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  detailsThirdParty?: string | null;
  detailsThirdPartyEn?: string | null;
  detailsComprehensive?: string | null;
  detailsComprehensiveEn?: string | null;
  price: number;
  thirdPartyPrice?: number;
  comprehensivePrice?: number;
};

type Props = {
  isEn: boolean;
  currency: string;
  offers: CarInsuranceOffer[];
};

/** شركات التأمين الإسلامية — تظهر فقط للسيارات الحرة */
export function CarInsuranceOffers({ isEn, currency, offers }: Props) {
  if (!offers.length) return null;

  return (
    <section className="mt-5 overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-b from-emerald-500/10 to-surface p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="rounded-2xl bg-emerald-500/15 p-2.5 text-emerald-300 ring-1 ring-emerald-400/25">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground">
            {isEn ? 'Islamic insurance partners' : 'شركات التأمين الإسلامية المعتمدة'}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-foreground/55">
            {isEn
              ? 'Available for free-zone cars — third-party and comprehensive prices for this vehicle.'
              : 'متاحة للسيارات الحرة — أسعار ضد الغير والشامل خاصة بهذه السيارة.'}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {offers.map((o) => {
          const third = o.thirdPartyPrice ?? o.price ?? 0;
          const comprehensive = o.comprehensivePrice ?? 0;
          const name = isEn ? o.nameEn : o.nameAr;
          const theme = resolvePartnerBrandTheme(o.slug, o.nameAr, o.nameEn, 'default-emerald');

          return (
            <PartnerBrandCard
              key={o.companyId}
              theme={theme}
              logoUrl={o.logoUrl}
              logoAlt={name}
              href={o.website}
              title={name}
            >
              <div className="mt-3 grid gap-2">
                {third > 0 && (
                  <div className={`rounded-xl px-3 py-2.5 ${theme.panel}`}>
                    <p className={`text-[11px] font-medium ${theme.muted}`}>
                      {isEn ? 'Third party' : 'ضد الغير'}
                    </p>
                    <p className={`mt-0.5 text-base font-black ${theme.accent}`}>
                      <Money amount={third} baseCurrency={currency} />
                    </p>
                    {(isEn ? o.detailsThirdPartyEn || o.detailsThirdParty : o.detailsThirdParty) && (
                      <p className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${theme.muted}`}>
                        {isEn ? o.detailsThirdPartyEn || o.detailsThirdParty : o.detailsThirdParty}
                      </p>
                    )}
                  </div>
                )}
                {comprehensive > 0 && (
                  <div className={`rounded-xl px-3 py-2.5 ${theme.panel}`}>
                    <p className={`text-[11px] font-medium ${theme.muted}`}>
                      {isEn ? 'Comprehensive' : 'شامل'}
                    </p>
                    <p className={`mt-0.5 text-base font-black ${theme.accent}`}>
                      <Money amount={comprehensive} baseCurrency={currency} />
                    </p>
                    {(isEn
                      ? o.detailsComprehensiveEn || o.detailsComprehensive
                      : o.detailsComprehensive) && (
                      <p className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${theme.muted}`}>
                        {isEn
                          ? o.detailsComprehensiveEn || o.detailsComprehensive
                          : o.detailsComprehensive}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </PartnerBrandCard>
          );
        })}
      </div>
    </section>
  );
}
