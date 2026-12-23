import { Money } from '@/components/money';
import { Link } from '@/i18n/navigation';
import { Suspense } from 'react';
import { getTranslations, getLocale } from 'next-intl/server';
import { getCar, getCars, getCatalogVisibility, getCatalogPlates, getHomeContent, getHomeHeroCarId } from '@/lib/api';
import { HeroSearch } from '@/components/hero-search';
import { CarCard } from '@/components/car-card';
import { MemoryTimeline } from '@/components/memory-timeline';
import { ViewingLocationNote, commonViewingLocation } from '@/components/viewing-location';
import { FeaturedCarAd } from '@/components/featured-car-ad';
import { CarsHighlight } from '@/components/cars-highlight';
import { HomePlatesSection } from '@/components/home-plates-section';
import { TrustStrip } from '@/components/trust-strip';
import { QuickCategories } from '@/components/quick-categories';
import { activeTempCarAds } from '@/lib/temp-car-ads';
import Image from 'next/image';
import { BrandLogo } from '@/components/brand-logo';
import { CarImage } from '@/components/car-image';
import { ArrowLeft, Zap } from 'lucide-react';

const LUXURY_MAKES = new Set(['mercedes-benz', 'bmw', 'porsche', 'lexus', 'audi', 'land rover', 'range rover', 'bentley', 'maserati', 'genesis']);
const PREMIUM_MAKES = ['avatr', 'tesla', 'polestar', 'hongqi', 'zeekr', 'lotus'];

type HeroCar = { id: string; title: string; cover: string | null; cashPrice: number; currency: string };

async function loadChosenHero(loaded: HeroCar[]): Promise<HeroCar | null> {
  const id = await getHomeHeroCarId();
  if (!id) return null;
  const hit = loaded.find((c) => c.id === id);
  if (hit) return hit.cover ? hit : null;
  try {
    const car = await getCar(id);
    const images = (car.images as Array<{ url: string; isCover?: boolean }> | undefined) ?? [];
    const cover = images.find((i) => i.isCover)?.url ?? images[0]?.url ?? null;
    const cashPrice = Number(car.cashPrice ?? 0);
    if (!cover) return null;
    return {
      id,
      title: String(car.title ?? ''),
      cover,
      cashPrice,
      currency: String(car.currency ?? 'JOD'),
    };
  } catch {
    return null;
  }
}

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

  const [catalog, homeContent] = await Promise.all([getCatalogVisibility(), getHomeContent()]);
  const custom = isEn ? null : homeContent;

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

  let soldApiCars: typeof apiCars = [];
  if (catalog.cars && !hasCarFilter && !platesMode) {
    try {
      soldApiCars = (await getCars({ limit: '100', status: 'sold' })).data.filter((c) => c.status === 'sold');
    } catch {
      soldApiCars = [];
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
    zeroKm?: boolean;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    fuelType?: string;
    status?: string;
    badge?: string | null;
    listedAt?: string | null;
    hasCarseer?: boolean;
    branch?: {
      name?: string;
      address?: string | null;
      mapUrl?: string | null;
      phone?: string | null;
    } | null;
    showroomService?: string | null;
    make: string;
    hay: string;
  };

  const fromApi = (car: (typeof apiCars)[number]): HomeCarCard => ({
    id: car.id,
    title: car.title,
    year: car.year,
    mileage: car.mileage,
    zeroKm: car.zeroKm,
    cashPrice: car.cashPrice,
    currency: car.currency,
    monthlyInstallment: car.monthlyInstallment,
    cover: car.cover,
    fuelType: car.fuelType,
    status: car.status,
    badge: car.badge ?? null,
    listedAt: car.listedAt ?? null,
    hasCarseer: car.hasCarseer ?? false,
    branch: car.branch ?? null,
    showroomService: car.showroomService ?? null,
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
  ].sort((a, b) => Number(b.cashPrice > 0) - Number(a.cashPrice > 0));
  /** صورة أول شاشة: السيارة المختارة من الإدارة، وإلا تلقائياً سيارة عليها سعر (الفاخرة ثم الأغلى) */
  const heroPool = apiCars
    .filter((c) => c.status !== 'sold' && c.cover && c.cashPrice > 0)
    .sort((a, b) => b.cashPrice - a.cashPrice);
  const heroCar =
    (catalog.cars ? await loadChosenHero([...apiCars, ...soldApiCars]) : null) ??
    heroPool.find((c) => LUXURY_MAKES.has(c.make.toLowerCase())) ??
    heroPool[0];
  /** أحدث 4 سيارات منشورة — تظهر أول الرئيسية بتاريخ النشر */
  const newArrivals = hasCarFilter
    ? []
    : homeCars
        .filter((c) => c.listedAt)
        .sort((a, b) => Date.parse(b.listedAt!) - Date.parse(a.listedAt!))
        .slice(0, 4)
        .sort((a, b) => Number(b.cashPrice > 0) - Number(a.cashPrice > 0));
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

  /** «من ذاكرة قازان» على الرئيسية: الفاخرة ثم المميزة (واحدة لكل ماركة) — بلا ماركات عادية */
  const memoryRank = (make: string) => {
    const m = make.toLowerCase();
    if (LUXURY_MAKES.has(m)) return 0;
    const i = PREMIUM_MAKES.indexOf(m);
    return i < 0 ? -1 : i + 1;
  };
  const memoryMakes = new Set<string>();
  const memoryCars = [
    ...soldApiCars.map((c) => ({ id: c.id, title: c.title, year: c.year, cover: c.cover, make: c.make, price: c.cashPrice })),
    ...(catalog.cars && !hasCarFilter ? activeTempCarAds().filter((c) => c.sold) : []).map((c) => ({
      id: c.id,
      title: `${c.makeEn} ${c.modelEn} ${c.year}`,
      year: c.year,
      cover: c.cover,
      make: c.makeEn,
      price: c.cashPrice,
    })),
  ]
    .filter((c) => c.cover && memoryRank(c.make) >= 0)
    .sort((a, b) => memoryRank(a.make) - memoryRank(b.make) || (b.price || 0) - (a.price || 0))
    .filter((c) => {
      const m = c.make.toLowerCase();
      if (memoryRank(m) === 0) return true;
      if (memoryMakes.has(m)) return false;
      memoryMakes.add(m);
      return true;
    })
    .slice(0, 8);

  const viewingLocation = commonViewingLocation([...newArrivals, ...shownCars], isEn);

  const values = [1, 2, 3, 4]
    .map((i) => {
      const item = custom?.values[i - 1];
      return {
        visible: item?.visible !== false,
        title: item?.title || home(`value${i}Title`),
        desc: item?.desc || home(`value${i}Desc`),
      };
    })
    .filter((v) => v.visible)
    .map((v, i) => ({ n: String(i + 1).padStart(2, '0'), title: v.title, desc: v.desc }));
  const showValues = catalog.homeInfo && homeContent?.valuesVisible !== false && values.length > 0;
  const valuesTitle = custom?.valuesTitle || home('valuesTitle');
  const valuesEyebrow = custom?.valuesEyebrow || home('valuesEyebrow');
  const heroTitle =
    custom?.heroTitle ||
    (isEn ? 'Your next car — a clear price and a viewing on your time' : 'سيارتك الجاية، بسعر واضح ومعاينة على موعدك');

  if (!catalog.cars && !catalog.plates) {
    return (
      <>
        <LuxuryEmptyHero />
        {showValues && <HomeValues values={values} title={valuesTitle} eyebrow={valuesEyebrow} />}
      </>
    );
  }

  return (
    <>
      <section className="under-header relative isolate">
        <div className="showroom-hero-art pointer-events-none absolute inset-0 -z-10 bg-[#09141f]">
          {/* على الجوال تذوب الصورة قبل حافتها السفلية، وإلا ظهر خط رفيع عندها. */}
          <div className="absolute inset-x-0 top-0 h-[min(67vw,360px)] max-md:[mask-image:linear-gradient(#000_72%,transparent_97%)] md:h-full">
            {heroCar?.cover && (
              <CarImage
                src={heroCar.cover}
                alt={heroCar.title}
                fill
                priority
                quality={90}
                sizes="100vw"
                className="object-cover object-center"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#09141f] via-[#09141f]/40 via-45% to-transparent md:from-black/80 md:via-black/50" />
          </div>
        </div>
        <div className={`mx-auto flex min-h-[300px] max-w-7xl flex-col justify-end px-4 pb-6 ${heroCar?.cover ? 'pt-[min(45vw,240px)]' : 'pt-16'} md:min-h-[max(420px,29vw)] md:pb-10 md:pt-16`}>
          <h1 className="font-display max-w-2xl text-3xl font-bold leading-[1.25] text-white drop-shadow md:text-5xl">
            {heroTitle}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {catalog.cars && (
              <Link
                href="/inventory"
                className="rounded-xl bg-accent px-6 py-3 text-sm font-bold text-black transition hover:opacity-90 md:text-base"
              >
                {isEn ? 'Browse cars' : 'شوف السيارات'}
              </Link>
            )}
            {catalog.sell && (
              <Link
                href="/sell"
                className="rounded-xl border border-white/60 bg-black/60 px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-black md:text-base"
              >
                {isEn ? 'Sell your car' : 'بِع سيارتك'}
              </Link>
            )}
          </div>
          {heroCar && (
            <Link
              href={`/inventory/${heroCar.id}`}
              className="mt-4 inline-flex flex-col items-start gap-0.5 self-start rounded-xl bg-black/70 px-3.5 py-2 text-white backdrop-blur-sm transition hover:bg-black/60"
            >
              <span dir="ltr" className="text-sm font-semibold">{heroCar.title}</span>
              {heroCar.cashPrice > 0 && (
                <Money amount={heroCar.cashPrice} baseCurrency={heroCar.currency} className="text-base font-bold text-attention" />
              )}
            </Link>
          )}
        </div>
      </section>

      <div className="relative z-40 mx-auto max-w-7xl px-4 pt-4">
        <Suspense fallback={<div className="mx-auto h-20 max-w-4xl animate-pulse rounded-2xl bg-surface-soft/60" />}>
          <HeroSearch carsOnly={!catalog.plates} platesOnly={!catalog.cars} />
        </Suspense>
        {catalog.cars && catalog.showrooms && !platesMode && viewingLocation && (
          <div className="mx-auto mt-3 max-w-4xl">
            <ViewingLocationNote {...viewingLocation} isEn={isEn} />
          </div>
        )}
      </div>

      {(catalog.cars || catalog.plates) && (
        <section className="relative bg-transparent pb-16 pt-5 md:pb-20">
          <div className="mx-auto max-w-7xl space-y-12 px-4 md:space-y-16">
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
                    <div className="mb-5 flex items-end justify-between gap-4">
                      <h2 className="font-display text-2xl font-bold text-foreground md:text-4xl">
                        {isEn ? 'Just arrived' : 'وصلت حديثاً'}
                      </h2>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {newArrivals.map((car) => (
                        <CarCard key={car.id} car={car} href={car.href} showListedDate hideLocation={Boolean(viewingLocation)} />
                      ))}
                    </div>
                  </div>
                )}
                {catalog.cars && (
                  <div id="home-cars">
                    <div className="mb-5 flex items-end justify-between gap-4">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-foreground md:text-4xl">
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
                          <CarCard key={car.id} car={car} href={car.href} hideLocation={Boolean(viewingLocation)} />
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
                    {!hasCarFilter && memoryCars.length > 0 && (
                      <div className="mt-14">
                        <h3 className="mb-6 font-display text-2xl font-bold text-foreground">
                          {isEn ? "Cars from Qazan's memory" : 'سيارات من ذاكرة قازان'}
                        </h3>
                        <MemoryTimeline cars={memoryCars.map(({id,title,year,cover}) => ({id,title,year,cover}))} />
                        <div className="mt-8 text-center">
                          <Link
                            href="/sold"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-foreground/70 hover:text-accent"
                          >
                            {isEn ? "See more from Qazan's memory" : 'شاهد المزيد من ذاكرة قازان'}
                            <ArrowLeft className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {!isFiltering && (
                  <div className="flex flex-col items-center">
                    <QuickCategories isEn={isEn} catalog={catalog} />
                    {catalog.homeInfo && <TrustStrip isEn={isEn} />}
                    {highlightCars.length > 0 && (
                      <div className="mt-8 w-full">
                        <CarsHighlight cars={highlightCars} variant="stories" />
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

      {!isFiltering && catalog.cars && featured && (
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

      {!isFiltering && showValues && <HomeValues values={values} title={valuesTitle} eyebrow={valuesEyebrow} />}
    </>
  );
}

function LuxuryEmptyHero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-6rem)] items-center justify-center overflow-hidden px-4">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_50%_42%,rgba(61,231,255,0.14),transparent_70%)]" />
      <div className="brand-lockup flex flex-col items-center text-center">
        <Image
          src="/brand/qazan-mark.png"
          alt=""
          width={320}
          height={320}
          priority
          className="brand-mark h-52 w-auto drop-shadow-[0_0_40px_rgba(61,231,255,0.25)] md:h-72"
        />
        <BrandLogo priority className="mt-6 h-14 w-auto md:h-20" />
        <div className="lux-gold-line mx-auto mt-8 w-24" />
      </div>
    </section>
  );
}

function HomeValues({
  values,
  title,
  eyebrow,
}: {
  values: ReadonlyArray<{ n: string; title: string; desc: string }>;
  title: string;
  eyebrow: string;
}) {
  return (
    <section className="bg-transparent py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-12 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-accent/80">{eyebrow}</p>
          <h2 className="font-display mt-2 text-3xl font-bold text-foreground md:text-4xl">{title}</h2>
          <div className="lux-gold-line mx-auto mt-5 w-28" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.n} className="rounded-2xl border border-accent/20 bg-transparent p-7">
              <p className="font-display text-3xl font-bold text-accent/80">{v.n}</p>
              <h3 className="mt-4 text-lg font-bold text-foreground">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
