import { Link } from '@/i18n/navigation';
import { getLocale } from 'next-intl/server';
import { Tag } from 'lucide-react';
import { FeaturedCarAd, TempCarAdCards } from '@/components/featured-car-ad';
import { activeTempAds, activeTopBanner, type TempAd } from '@/lib/temp-ads';
import { activeTempCarAds } from '@/lib/temp-car-ads';

const toneBorder: Record<TempAd['tone'], string> = {
  primary: 'border-primary',
  accent: 'border-accent',
  dark: 'border-ink',
};

function pick(ad: TempAd, locale: string, ar: keyof TempAd, en: keyof TempAd) {
  return (locale === 'en' ? ad[en] : ad[ar]) as string;
}

export default async function OffersPage() {
  const locale = await getLocale();
  const banner = activeTopBanner();
  const ads = activeTempAds();
  const cars = activeTempCarAds();
  const isEn = locale === 'en';
  const [featured, ...rest] = cars;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface border border-ink/15 px-3 py-1 text-xs font-semibold text-accent">
        <Tag className="h-3.5 w-3.5" />
        {isEn ? 'Temporary ads' : 'إعلانات مؤقتة'}
      </div>
      <h1 className="mb-2 text-3xl font-bold">{isEn ? 'Offers & promotions' : 'العروض والإعلانات'}</h1>
      <p className="mb-8 max-w-3xl text-primary/55">
        {isEn
          ? 'Demo promotions and car ads for UI review. Toggle off via TEMP_ADS_ENABLED.'
          : 'عروض وإعلانات سيارات تجريبية لمراجعة الواجهة. يمكن إيقافها عبر TEMP_ADS_ENABLED.'}
      </p>

      {featured && (
        <div className="mb-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              {isEn ? 'Featured car ad' : 'إعلان السيارة المميز'}
            </h2>
            <Link href={`/cars/${featured.slug}`} className="text-sm font-semibold text-accent hover:underline">
              {isEn ? 'Open full ad' : 'فتح الإعلان كاملاً'}
            </Link>
          </div>
          <FeaturedCarAd car={featured} />
          {rest.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-4 text-lg font-semibold">
                {isEn ? 'More cars' : 'سيارات أخرى'}
              </h3>
              <TempCarAdCards cars={rest} />
            </div>
          )}
        </div>
      )}

      {banner && (
        <div className="mb-6 max-w-4xl rounded-2xl border-2 border-ink bg-surface-soft p-6 text-ink shadow-sm">
          <span className="mb-2 inline-block rounded bg-black/15 px-2 py-0.5 text-[11px] font-bold uppercase">
            {pick(banner, locale, 'badge', 'badgeEn')}
          </span>
          <h2 className="text-xl font-bold">{pick(banner, locale, 'title', 'titleEn')}</h2>
          <p className="mt-1 opacity-90">{pick(banner, locale, 'desc', 'descEn')}</p>
          <div className="mt-4 flex items-center gap-4">
            <Link
              href={banner.href}
              className="rounded-lg border-2 border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-soft"
            >
              {pick(banner, locale, 'cta', 'ctaEn')}
            </Link>
            <span className="text-xs opacity-70">
              {isEn ? `Until ${banner.until}` : `حتى ${banner.until}`}
            </span>
          </div>
        </div>
      )}

      <div className="max-w-4xl">
        <h2 className="mb-4 text-xl font-bold">{isEn ? 'Other promotions' : 'عروض أخرى'}</h2>
        {ads.length === 0 ? (
          <p className="text-center text-primary/55">
            {isEn ? 'No active temporary ads.' : 'لا توجد إعلانات مؤقتة نشطة.'}
          </p>
        ) : (
          <div className="grid gap-4">
            {ads.map((ad) => (
              <div
                key={ad.id}
                className={`rounded-xl border-l-4 bg-surface-soft p-6 shadow-sm ${toneBorder[ad.tone]}`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-bold text-primary/70">
                    {pick(ad, locale, 'badge', 'badgeEn')}
                  </span>
                  <span className="text-xs text-primary/45">
                    {isEn ? `Until ${ad.until}` : `صالح حتى ${ad.until}`}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-primary">{pick(ad, locale, 'title', 'titleEn')}</h2>
                <p className="mt-1 text-primary/70">{pick(ad, locale, 'desc', 'descEn')}</p>
                <Link href={ad.href} className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
                  {pick(ad, locale, 'cta', 'ctaEn')} →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
