import { Link } from '@/i18n/navigation';
import { Suspense } from 'react';
import { getTranslations, getLocale } from 'next-intl/server';
import { getCars, getCatalogVisibility, getCatalogPlates } from '@/lib/api';
import { HeroSearch } from '@/components/hero-search';
import { CarCard } from '@/components/car-card';
import { FeaturedCarAd } from '@/components/featured-car-ad';
import { CarsHighlight } from '@/components/cars-highlight';
import { HomePlatesSection } from '@/components/home-plates-section';
import { TrustStrip } from '@/components/trust-strip';
import { QuickCategories } from '@/components/quick-categories';
import { activeTempCarAds } from '@/lib/temp-car-ads';
import { ArrowLeft, Zap } from 'lucide-react';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    make?: string;
    year?: string;
    q?: string;
    code?: string;
    digits?: string;
    tab?: string;
  }>;
}) {
  const t = await getTranslations('hero');
  const home = await getTranslations('home');
  const platesT = await getTranslations('plates');
  const locale = await getLocale();
  const isEn = locale === 'en';
  const sp = await searchParams;

  const filterMake = (sp.make ?? '').trim();
  const filterYear = (sp.year ?? '').trim();
  const filterQ = (sp.q ?? '').trim();

  const plateCode = (sp.code ?? '').trim();
  const plateDigits = (sp.digits ?? '').trim();
  const platesMode = sp.tab === 'plates' || Boolean(plateCode || plateDigits);
  const plateQ = platesMode ? filterQ : '';
  const hasPlateFilter = Boolean(plateCode || plateDigits || (platesMode && plateQ));
  const hasCarFilter = !platesMode && Boolean(filterMake || filterYear || filterQ);
  const isFiltering = hasCarFilter || platesMode;

  const catalog = await getCatalogVisibility();

  let apiCars: Awaited<ReturnType<typeof getCars>>['data'] = [];
  if (catalog.cars) {
    try {
      const yearNum = filterYear ? Number(filterYear) : NaN;
      const res = await getCars({
        limit: hasCarFilter ? '48' : '32',
        status: 'all',
        ...(filterMake && { make: filterMake }),
        ...(filterQ && { search: filterQ }),
        ...(Number.isFinite(yearNum) && {
          yearMin: String(yearNum),
          yearMax: String(yearNum),
        }),
      });
      apiCars = res.data;
    } catch {
      apiCars = [];
    }
  }

  let poolCars: typeof apiCars = [];
  if (catalog.cars && hasCarFilter) {
    try {
      poolCars = (await getCars({ limit: '100', status: 'all' })).data;
    } catch {
      poolCars = [];
    }
  }

  const tempCars = catalog.cars
    ? activeTempCarAds().filter((car) => {
        if (car.sold) return false;
        if (!hasCarFilter) return true;
        const hay = `${car.make} ${car.makeEn} ${car.model} ${car.modelEn} ${car.trim} ${car.trimEn}`.toLowerCase();
        if (filterMake) {
          const m = filterMake.toLowerCase();
          if (!hay.includes(m) && car.makeEn.toLowerCase() !== m) return false;
        }
        if (filterQ && !hay.includes(filterQ.toLowerCase())) return false;
        if (filterYear && car.year !== Number(filterYear)) return false;
        return true;
      })
    : [];

  const availableTempAds = catalog.cars ? activeTempCarAds().filter((c) => !c.sold) : [];
  const featured = availableTempAds[0];
  const highlightCars = availableTempAds.slice(0, 18);

  // نحمل قائمة واسعة على الرئيسية؛ التوسيع يحدث في الصفحة دون الانتقال لـ /plates
  let apiPlates: Awaited<ReturnType<typeof getCatalogPlates>> = [];
  if (catalog.plates) {
    try {
      apiPlates = await getCatalogPlates();
    } catch {
      apiPlates = [];
    }
  }
  const homePlates = catalog.plates
    ? apiPlates
        .filter((p) => !p.sold)
        .slice(0, 48)
        .filter((p) => {
          if (!hasPlateFilter && !platesMode) return true;
          if (plateCode && p.code !== plateCode) return false;
          if (plateDigits && p.digits.length !== Number(plateDigits)) return false;
          if (plateQ) {
            const hay = `${p.code} ${p.number} ${p.digits}`.toLowerCase();
            if (!hay.includes(plateQ.toLowerCase())) return false;
          }
          return true;
        })
    : [];

  type HomeCarCard = {
    id: string;
    href?: string;
    title: string;
    year: number;
    mileage: number;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    status?: string;
    badge?: string | null;
    listedAt?: string | null;
    hasCarseer?: boolean;
    branch?: { name?: string; address?: string | null } | null;
    make: string;
    hay: string;
  };

  const fromApi = (car: (typeof apiCars)[number]): HomeCarCard => ({
    id: car.id,
    title: car.title,
    year: car.year,
    mileage: car.mileage,
    cashPrice: car.cashPrice,
    currency: car.currency,
    monthlyInstallment: car.monthlyInstallment,
    cover: car.cover,
    status: car.status,
    badge: car.badge ?? null,
    listedAt: car.listedAt ?? null,
    hasCarseer: car.hasCarseer ?? false,
    branch: car.branch ?? null,
    make: car.make,
    hay: `${car.make} ${car.model} ${car.title}`.toLowerCase(),
  });
  const fromTemp = (car: ReturnType<typeof activeTempCarAds>[number]): HomeCarCard => ({
    id: car.id,
    href: `/cars/${car.slug}`,
    title: `${car.makeEn} ${car.modelEn} ${car.trimEn}`,
    year: car.year,
    mileage: car.mileage ?? 0,
    cashPrice: car.cashPrice,
    currency: car.currency,
    monthlyInstallment: car.monthlyFrom,
    cover: car.cover,
    status: car.sold ? 'sold' : 'available',
    make: car.makeEn,
    hay: `${car.make} ${car.makeEn} ${car.model} ${car.modelEn} ${car.trim} ${car.trimEn}`.toLowerCase(),
  });

  const homeCars: HomeCarCard[] = [
    ...apiCars.filter((car) => car.status !== 'sold').map(fromApi),
    ...tempCars.map(fromTemp),
  ];
  /** أحدث 4 سيارات منشورة — تظهر أول الرئيسية بتاريخ النشر */
  const newArrivals = hasCarFilter
    ? []
    : homeCars
        .filter((c) => c.listedAt)
        .sort((a, b) => Date.parse(b.listedAt!) - Date.parse(a.listedAt!))
        .slice(0, 4);
  const newIds = new Set(newArrivals.map((c) => c.id));
  const shownCars = hasCarFilter ? homeCars : homeCars.filter((c) => !newIds.has(c.id)).slice(0, 20);

  const similarCars: HomeCarCard[] = (() => {
    if (!hasCarFilter) return [];
    const shownIds = new Set(shownCars.map((c) => c.id));
    const wantMake = filterMake.toLowerCase();
    const wantYear = filterYear ? Number(filterYear) : NaN;
    const words = filterQ.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    const pool = [
      ...poolCars.filter((c) => c.status !== 'sold').map(fromApi),
      ...availableTempAds.map(fromTemp),
    ];
    return pool
      .filter((c) => !shownIds.has(c.id))
      .map((c) => {
        let score = 0;
        if (wantMake && (c.make.toLowerCase() === wantMake || c.hay.includes(wantMake))) score += 4;
        if (Number.isFinite(wantYear)) {
          const diff = Math.abs(c.year - wantYear);
          if (diff <= 1) score += 2;
          else if (diff <= 3) score += 1;
        }
        if (words.some((w) => c.hay.includes(w))) score += 3;
        return { c, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.c.year - a.c.year)
      .slice(0, 8)
      .map((x) => x.c);
  })();

  const values = [
    { n: '01', titleKey: 'value1Title', descKey: 'value1Desc' },
    { n: '02', titleKey: 'value2Title', descKey: 'value2Desc' },
    { n: '03', titleKey: 'value3Title', descKey: 'value3Desc' },
    { n: '04', titleKey: 'value4Title', descKey: 'value4Desc' },
  ] as const;

  return (
    <>
      <section className="relative min-h-[480px] bg-transparent md:min-h-[560px]">
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-8 pt-10 text-center md:pb-10 md:pt-14">
          <div className="lux-reveal lux-hero-badge glass-shade mb-5 inline-flex items-center gap-2 rounded-full border border-accent/50 px-4 py-1.5 text-xs font-semibold text-accent">
            <Zap className="h-3.5 w-3.5" />
            {isEn ? 'Find · View · Drive' : 'ابحث · عاين · امتلك'}
          </div>
          <h1 className="lux-reveal lux-hero-title font-display max-w-4xl text-4xl font-bold leading-[1.15] text-foreground md:text-6xl">
            {t('title')}
          </h1>
          <p className="lux-reveal-delay mx-auto mt-4 max-w-xl text-base font-light leading-relaxed text-foreground/85 md:text-lg">
            {isEn
              ? 'Search the inventory, book a viewing, and leave with clarity.'
              : 'ابحث في المخزون، احجز معاينة، واترك المعرض وأنت واضح القرار.'}
          </p>

          <div className="lux-reveal-delay relative z-40 mt-10 w-full">
            <Suspense fallback={<div className="mx-auto h-28 max-w-4xl animate-pulse rounded-2xl bg-surface-soft/60" />}>
              <HeroSearch />
            </Suspense>
          </div>

          {!isFiltering && <QuickCategories isEn={isEn} />}

          <TrustStrip isEn={isEn} />

          {!isFiltering && highlightCars.length > 0 && (
            <div className="lux-reveal-delay mt-8 w-full">
              <CarsHighlight cars={highlightCars} variant="stories" />
            </div>
          )}
        </div>
      </section>

      {(catalog.cars || catalog.plates) && (
        <section className="relative bg-transparent pb-16 pt-4 md:pb-20 md:pt-6">
          <div className="mx-auto max-w-7xl space-y-16 px-4 md:space-y-20">
            {platesMode ? (
              <>
                {catalog.plates && (
                  <HomePlatesSection
                    plates={homePlates}
                    showAllInitially
                    title={platesT('homeTitle')}
                    resultLabel={
                      isEn
                        ? `${homePlates.length} result${homePlates.length === 1 ? '' : 's'}`
                        : `${homePlates.length} نتيجة`
                    }
                  />
                )}
              </>
            ) : (
              <>
                {catalog.cars && newArrivals.length > 0 && (
                  <div id="new-arrivals">
                    <div className="mb-8 flex items-end justify-between gap-4">
                      <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                        {isEn ? 'Just arrived' : 'وصلت حديثاً'}
                      </h2>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {newArrivals.map((car) => (
                        <CarCard key={car.id} car={car} href={car.href} showListedDate />
                      ))}
                    </div>
                  </div>
                )}
                {catalog.cars && (
                  <div id="home-cars">
                    <div className="mb-10 flex items-end justify-between gap-4">
                      <div>
                        <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
                          {home('featured')}
                        </h2>
                        {hasCarFilter && (
                          <p className="mt-2 text-sm text-foreground/55">
                            {isEn
                              ? `${shownCars.length} result${shownCars.length === 1 ? '' : 's'}`
                              : `${shownCars.length} نتيجة`}
                          </p>
                        )}
                      </div>
                      <Link
                        href="/inventory"
                        className="inline-flex items-center gap-1 text-sm font-semibold tracking-wide text-accent hover:opacity-80"
                      >
                        {home('viewAll')}
                        <ArrowLeft className="h-4 w-4" />
                      </Link>
                    </div>
                    {shownCars.length > 0 ? (
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {shownCars.map((car) => (
                          <CarCard key={car.id} car={car} href={car.href} />
                        ))}
                      </div>
                    ) : (
                      <p className="glass-shade rounded-2xl border border-dashed border-accent/25 py-16 text-center text-foreground/70">
                        {hasCarFilter
                          ? isEn
                            ? 'No cars match these filters.'
                            : 'لا توجد سيارات مطابقة لهذا الفلتر.'
                          : home('usingTempInventory')}
                      </p>
                    )}
                    {similarCars.length > 0 && (
                      <div className="mt-14">
                        <h3 className="mb-6 font-display text-2xl font-bold text-foreground">
                          {isEn ? 'Similar options' : 'خيارات قريبة من طلبك'}
                        </h3>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {similarCars.map((car) => (
                            <CarCard key={car.id} car={car} href={car.href} />
                          ))}
                        </div>
                      </div>
                    )}
                    {!hasCarFilter && (
                      <div className="mt-8 text-center">
                        <Link
                          href="/sold"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-foreground/70 hover:text-accent"
                        >
                          {isEn ? "Cars from Qazan's memory" : 'سيارات من ذاكرة قازان'}
                          <ArrowLeft className="h-4 w-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}
                {catalog.plates && !hasCarFilter && (
                  <HomePlatesSection
                    plates={homePlates}
                    showAllInitially={false}
                    title={platesT('homeTitle')}
                  />
                )}
              </>
            )}
          </div>
        </section>
      )}

      {!isFiltering && featured && (
        <section className="bg-transparent py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-accent">
                  <Zap className="h-3.5 w-3.5" />
                  {isEn ? 'Featured car' : 'سيارة مميزة'}
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold text-foreground md:text-4xl">
                  {isEn ? featured.headlineEn : featured.headline}
                </h2>
                <div className="lux-gold-line mt-5 w-32" />
              </div>
              <Link
                href={`/cars/${featured.slug}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:opacity-80"
              >
                {isEn ? 'Open full ad' : 'فتح الإعلان كاملاً'}
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="ev-glow glass-shade overflow-hidden rounded-3xl border border-accent/30">
              <FeaturedCarAd car={featured} />
            </div>
          </div>
        </section>
      )}

      {!isFiltering && (
        <section className="bg-transparent py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-12 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-accent/80">
                {home('valuesEyebrow')}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold text-foreground md:text-4xl">
                {home('valuesTitle')}
              </h2>
              <div className="lux-gold-line mx-auto mt-5 w-28" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((v) => (
                <div
                  key={v.n}
                  className="rounded-2xl border border-accent/20 bg-transparent p-7"
                >
                  <p className="font-display text-3xl font-bold text-accent/80">{v.n}</p>
                  <h3 className="mt-4 text-lg font-bold text-foreground">{home(v.titleKey)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/85">{home(v.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
