'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type FormEvent,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, usePathname } from '@/i18n/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { Loader2, Search, SlidersHorizontal } from 'lucide-react';
import { MakeLogoSelect } from '@/components/make-logo-select';
import { getCarMakes, type PublicCarMake } from '@/lib/api';
import { DIGIT_LENGTH_OPTIONS, PLATE_CODES, digitLengthLabel, type PlateDigitLength } from '@/lib/plates';
import {
  loadInventoryFacets,
  yearsForMake,
  type InventoryFacets,
} from '@/lib/inventory-facets';

type Category = 'cars' | 'plates';

type Props = {
  /** إخفاء تبويب اللوحات (صفحة المخزون) */
  carsOnly?: boolean;
  /** إخفاء تبويب السيارات (قسم السيارات مخفي من الإدارة) */
  platesOnly?: boolean;
  className?: string;
};

export function HeroSearch({ carsOnly = false, platesOnly = false, className }: Props) {
  const t = useTranslations('hero');
  const platesT = useTranslations('plates');
  const locale = useLocale();
  const isEn = locale === 'en';
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const onPlatesPage = pathname.startsWith('/plates');
  const onInventoryPage = pathname.startsWith('/inventory');

  const [category, setCategory] = useState<Category>(
    carsOnly || onInventoryPage ? 'cars' : platesOnly || onPlatesPage ? 'plates' : 'cars',
  );
  const [make, setMake] = useState('');
  const [year, setYear] = useState('');
  const [q, setQ] = useState('');
  const [plateCode, setPlateCode] = useState('');
  const [plateDigits, setPlateDigits] = useState<PlateDigitLength | ''>('');
  const [plateQ, setPlateQ] = useState('');
  const [facets, setFacets] = useState<InventoryFacets | null>(null);
  const [makeCatalog, setMakeCatalog] = useState<PublicCarMake[]>([]);
  const [isFiltering, startFiltering] = useTransition();
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      loadInventoryFacets(),
      getCarMakes().catch(() => [] as PublicCarMake[]),
    ]).then(([f, makes]) => {
      if (cancelled) return;
      setFacets(f);
      setMakeCatalog(makes);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableMakes = facets?.makes ?? [];
  const makeOptions = useMemo(() => {
    const byName = new Map(makeCatalog.map((item) => [item.name, item]));
    return availableMakes.map((name) => ({
      name,
      label: name,
      logo: byName.get(name)?.logo ?? null,
    }));
  }, [availableMakes, makeCatalog]);
  const availableYears = useMemo(() => {
    if (!facets) return [] as number[];
    return yearsForMake(facets, make);
  }, [facets, make]);

  const goCars = useCallback(
    (next: { make: string; year: string; q: string }, scrollToResults = true) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set('q', next.q.trim());
      if (next.make) params.set('make', next.make);
      if (next.year) params.set('year', next.year);
      const qs = params.toString();
      const path = onInventoryPage || carsOnly ? '/inventory' : '/';
      const target = qs ? `${path}?${qs}` : path;
      const current =
        (onInventoryPage || carsOnly ? '/inventory' : '/') +
        (searchParams.toString() ? `?${searchParams.toString()}` : '');
      if (current !== target) {
        startFiltering(() => {
          router.replace(target, { scroll: false });
        });
      }
      if (scrollToResults && !onInventoryPage && !carsOnly) {
        window.setTimeout(() => {
          document.getElementById('home-cars')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    },
    [carsOnly, onInventoryPage, router, searchParams, startFiltering],
  );

  const goPlates = useCallback(
    (next: { code: string; digits: PlateDigitLength | ''; q: string }, scrollToResults = true) => {
      const params = new URLSearchParams();
      params.set('tab', 'plates');
      if (next.code) params.set('code', next.code);
      if (next.digits) params.set('digits', String(next.digits));
      if (next.q.trim()) params.set('q', next.q.trim());
      const qs = params.toString();
      const path = onPlatesPage ? '/plates' : '/';
      const target = qs ? `${path}?${qs}` : `${path}?tab=plates`;
      const current =
        (onPlatesPage ? '/plates' : '/') +
        (searchParams.toString() ? `?${searchParams.toString()}` : '');
      if (current !== target) {
        startFiltering(() => {
          router.replace(target, { scroll: false });
        });
      }
      if (scrollToResults && !onPlatesPage) {
        window.setTimeout(() => {
          document.getElementById('home-plates')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    },
    [onPlatesPage, router, searchParams, startFiltering],
  );

  useEffect(() => {
    const makeP = searchParams.get('make') ?? '';
    const yearP = searchParams.get('year') ?? '';
    const qP = searchParams.get('q') ?? '';
    const codeP = searchParams.get('code') ?? '';
    const digitsP = searchParams.get('digits') ?? '';
    const tabP = searchParams.get('tab') ?? '';

    if (platesOnly || (!carsOnly && (onPlatesPage || tabP === 'plates' || codeP || digitsP))) {
      setCategory('plates');
      setPlateCode(codeP);
      setPlateDigits(digitsP ? (Number(digitsP) as PlateDigitLength) : '');
      setPlateQ(qP);
      return;
    }

    setCategory('cars');
    setMake(makeP);
    setYear(yearP);
    setQ(qP);
  }, [searchParams, carsOnly, platesOnly, onInventoryPage, onPlatesPage]);

  useEffect(() => {
    if (!facets || !year) return;
    const allowed = yearsForMake(facets, make).map(String);
    if (!allowed.includes(year)) setYear('');
  }, [facets, make, year]);

  function selectTab(tab: Category) {
    setCategory(tab);
    if (tab === 'plates') {
      goPlates({ code: plateCode, digits: plateDigits, q: plateQ }, false);
    } else {
      goCars({ make, year, q }, false);
    }
  }

  function changeMake(value: string) {
    const nextYears = facets ? yearsForMake(facets, value).map(String) : [];
    setMake(value);
    setYear((current) => (current && nextYears.includes(current) ? current : ''));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (category === 'plates') {
      goPlates({ code: plateCode, digits: plateDigits, q: plateQ });
    } else {
      goCars({ make, year, q });
    }
  }

  const tabs: { id: Category; label: string }[] = carsOnly || platesOnly
    ? []
    : [
        { id: 'cars', label: t('catCars') },
        { id: 'plates', label: t('catPlates') },
      ];

  const field =
    'w-full rounded-xl border border-accent/20 bg-black/20 px-3 py-3 text-sm text-foreground outline-none backdrop-blur-sm placeholder:text-foreground/45 transition focus:border-accent/55 focus:bg-black/30';

  const yearSelectValue = availableYears.map(String).includes(year) ? year : '';

  return (
    <div
      className={`relative ${
        className ??
        'glass-shade glass-no-dots z-30 mx-auto w-full max-w-4xl overflow-visible rounded-2xl'
      }`}
    >

      {tabs.length > 0 && (
        <div className="flex border-b border-accent/15" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              onClick={() => selectTab(tab.id)}
              className={`flex-1 px-3 py-2.5 text-sm font-semibold tracking-[0.08em] transition sm:text-base ${
                category === tab.id
                  ? 'border-b-2 border-accent text-accent'
                  : 'text-foreground/55 hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submitSearch}>
      {category === 'cars' ? (
        <div className="flex flex-wrap gap-2 p-3 sm:flex-nowrap sm:p-4">
          <label className="order-1 flex min-w-0 flex-1 sm:order-3">
            <span className="sr-only">{t('searchLabel')}</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className={field}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`order-2 inline-flex items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition sm:hidden ${
              showFilters || make || year
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-accent/25 text-foreground/80'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {isEn ? 'Filter' : 'فلتر'}
          </button>
          <div className={`order-4 w-full grid-cols-2 gap-2 sm:contents ${showFilters ? 'grid' : 'hidden'}`}>
          <div className="min-w-0 sm:order-1 sm:w-52 sm:shrink-0">
            <MakeLogoSelect
              value={make}
              options={makeOptions}
              allLabel={t('filterMake')}
              allOptionLabel={isEn ? 'All cars' : 'كل السيارات'}
              searchLabel={isEn ? 'Search makes…' : 'ابحث عن ماركة…'}
              emptyLabel={isEn ? 'No matching make' : 'لا توجد ماركة مطابقة'}
              onChange={changeMake}
            />
          </div>
          <label className="min-w-0 sm:order-2 sm:w-36 sm:shrink-0">
            <span className="sr-only">{t('filterYear')}</span>
            <select
              value={yearSelectValue}
              onChange={(e) => setYear(e.target.value)}
              className={field}
              disabled={availableYears.length === 0}
            >
              <option value="">{t('yearAll')}</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          </div>
          <button
            type="submit"
            disabled={isFiltering}
            aria-label={isEn ? 'Show results' : 'عرض النتائج'}
            className="order-3 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-bold text-black transition hover:opacity-90 disabled:opacity-60 sm:order-4 sm:px-6"
          >
            {isFiltering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span className="hidden sm:inline">{isEn ? 'Search' : 'ابحث'}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3 p-4 pb-0 sm:grid-cols-3 sm:p-5 sm:pb-0">
          <label className="block text-start">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              {platesT('filterCode')}
            </span>
            <select
              value={plateCode}
              onChange={(e) => setPlateCode(e.target.value)}
              className={field}
            >
              <option value="">{platesT('codeAll')}</option>
              {PLATE_CODES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-start">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              {platesT('filterDigits')}
            </span>
            <select
              value={plateDigits}
              onChange={(e) =>
                setPlateDigits(
                  e.target.value ? (Number(e.target.value) as PlateDigitLength) : '',
                )
              }
              className={field}
            >
              <option value="">{platesT('digitsAll')}</option>
              {DIGIT_LENGTH_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {digitLengthLabel(n, isEn)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-start">
            <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              <Search className="h-3 w-3" />
              {platesT('filterNumber')}
            </span>
            <input
              value={plateQ}
              onChange={(e) => setPlateQ(e.target.value)}
              placeholder={platesT('filterNumberPlaceholder')}
              className={field}
              dir="ltr"
            />
          </label>
        </div>
      )}
        {category === 'plates' && (
        <div className="p-4 sm:px-5 sm:pb-5">
          <button
            type="submit"
            disabled={isFiltering}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition hover:opacity-90 disabled:opacity-60"
          >
            {isFiltering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {isEn ? 'Show results' : 'عرض النتائج'}
          </button>
        </div>
        )}
      </form>
    </div>
  );
}
