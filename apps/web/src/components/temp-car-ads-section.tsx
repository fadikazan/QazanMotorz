import { getLocale } from 'next-intl/server';
import { Tag } from 'lucide-react';
import { FeaturedCarAd, TempCarAdCards } from '@/components/featured-car-ad';
import { activeTempCarAds } from '@/lib/temp-car-ads';

export async function TempCarAdsSection() {
  const locale = await getLocale();
  const cars = activeTempCarAds();
  if (cars.length === 0) return null;

  const featured = cars[0];
  if (!featured) return null;
  const rest = cars.slice(1);
  const isEn = locale === 'en';

  return (
    <section className="bg-transparent py-12 md:py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface border border-ink/15 px-3 py-1 text-xs font-semibold text-accent">
              <Tag className="h-3.5 w-3.5" />
              {isEn ? 'Featured listing' : 'إعلان مميز'}
            </div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              {isEn ? 'Changan Eado Plus 2026' : 'شانجان إيدو بلس 2026'}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-primary/55">
              {isEn
                ? 'Photos, specs, and pricing — temporary showcase for review.'
                : 'صور ومواصفات وأسعار — عرض مؤقت للمراجعة.'}
            </p>
          </div>
        </div>

        <div>
          <FeaturedCarAd car={featured} />
          <div className="mt-4 text-center">
            <a
              href={`/cars/${featured.slug}`}
              className="text-sm font-semibold text-accent hover:underline"
            >
              {isEn ? 'Open full ad' : 'فتح الإعلان كاملاً'}
            </a>
          </div>
        </div>

        {rest.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-4 text-base font-semibold text-primary/80">
              {isEn ? 'Other trims' : 'فئات أخرى'}
            </h3>
            <TempCarAdCards cars={rest} />
          </div>
        )}
      </div>
    </section>
  );
}
