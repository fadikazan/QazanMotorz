import { Link } from '@/i18n/navigation';
import { getLocale } from 'next-intl/server';
import { ArrowLeft, Tag } from 'lucide-react';
import { activeTempAds, type TempAd } from '@/lib/temp-ads';

const toneClass: Record<TempAd['tone'], string> = {
  primary: 'text-ink',
  accent: 'text-ink',
  dark: 'text-ink',
};

const ctaClass: Record<TempAd['tone'], string> = {
  primary: 'border border-accent/50 bg-accent/15 text-accent hover:bg-accent/25',
  accent: 'border border-accent bg-accent/20 text-accent hover:bg-accent/30',
  dark: 'border border-foreground/40 bg-black/30 text-foreground hover:border-accent hover:text-accent',
};

function pick(ad: TempAd, locale: string, ar: keyof TempAd, en: keyof TempAd) {
  return (locale === 'en' ? ad[en] : ad[ar]) as string;
}

type Props = {
  limit?: number;
  title?: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  showHeader?: boolean;
};

export async function PromoAds({
  limit,
  title = 'عروض كهربائية',
  titleEn = 'EV offers',
  subtitle = 'شحن · مدى · تمويل — عروض مؤقتة للمراجعة',
  subtitleEn = 'Charge · Range · Finance — temporary showcase offers',
  showHeader = true,
}: Props) {
  const locale = await getLocale();
  const ads = activeTempAds().slice(0, limit);

  if (ads.length === 0) return null;

  return (
    <section className="bg-transparent py-14">
      <div className="mx-auto max-w-7xl px-4">
        {showHeader && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-sm">
                <Tag className="h-3.5 w-3.5" />
                {locale === 'en' ? 'EV offers' : 'عروض EV'}
              </div>
              <h2 className="text-2xl font-bold text-ink">{locale === 'en' ? titleEn : title}</h2>
              <p className="mt-1 text-sm text-ink/80">{locale === 'en' ? subtitleEn : subtitle}</p>
            </div>
            <Link href="/offers" className="flex items-center gap-1 text-sm font-medium text-ink hover:underline">
              {locale === 'en' ? 'All offers' : 'كل العروض'}
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ads.map((ad) => (
            <article
              key={ad.id}
              className={`glass-card relative flex flex-col overflow-hidden p-5 ${toneClass[ad.tone]}`}
            >
              <div className="glass-card-info flex h-full flex-col">
                <span className="mb-3 inline-flex w-fit rounded-md border border-accent/25 bg-black/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">
                  {pick(ad, locale, 'badge', 'badgeEn')}
                </span>
                <h3 className="text-lg font-bold leading-snug text-ink">{pick(ad, locale, 'title', 'titleEn')}</h3>
                <p className="mt-2 flex-1 text-sm text-ink/85">{pick(ad, locale, 'desc', 'descEn')}</p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <Link
                    href={ad.href}
                    className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${ctaClass[ad.tone]}`}
                  >
                    {pick(ad, locale, 'cta', 'ctaEn')}
                  </Link>
                  <span className="text-[11px] text-ink/50">
                    {locale === 'en' ? `Until ${ad.until}` : `حتى ${ad.until}`}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
