'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, usePathname } from '@/i18n/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { Loader2, Search } from 'lucide-react';
import { MakeLogoSelect } from '@/components/make-logo-select';
import { getCarMakes, type PublicCarMake } from '@/lib/api';
import { DIGIT_LENGTH_OPTIONS, PLATE_CODES, digitLengthLabel, type PlateDigitLength } from '@/lib/plates';
import {
  loadInventoryFacets,
  yearsForMake,
  type InventoryFacets,
} from '@/lib/inventory-facets';
import { localizeMakeName } from '@/lib/car-brands';

type Category = 'cars' | 'plates';

const TEXT_DEBOUNCE_MS = 400;

type Props = {
  /** إخفاء تبويب اللوحات (صفحة المخزون) */
  carsOnly?: boolean;
  className?: string;
};

export function HeroSearch({ carsOnly = false, className }: Props) {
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
    carsOnly || onInventoryPage ? 'cars' : onPlatesPage ? 'plates' : 'cars',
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

  const carsTextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const platesTextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipCarsAuto = useRef(true);
  const skipPlatesAuto = useRef(true);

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
      label: localizeMakeName(name, isEn),
      logo: byName.get(name)?.logo ?? null,
    }));
  }, [availableMakes, makeCatalog, isEn]);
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
      if (current === target) return;
      startFiltering(() => {
        router.replace(target, { scroll: false });
      });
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
      if (current === target) return;
      startFiltering(() => {
        router.replace(target, { scroll: false });
      });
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

    if (!carsOnly && (onPlatesPage || tabP === 'plates' || codeP || digitsP)) {
      skipPlatesAuto.current = true;
      setCategory('plates');
      setPlateCode(codeP);
      setPlateDigits(digitsP ? (Number(digitsP) as PlateDigitLength) : '');
      setPlateQ(qP);
      return;
    }

    skipCarsAuto.current = true;
    setCategory('cars');
    setMake(makeP);
    setYear(yearP);
    setQ(qP);
  }, [searchParams, carsOnly, onInventoryPage, onPlatesPage]);

  useEffect(() => {
    if (!facets || !year) return;
    const allowed = yearsForMake(facets, make).map(String);
    if (!allowed.includes(year)) {
      skipCarsAuto.current = true;
      setYear('');
      goCars({ make, year: '', q });
    }
  }, [facets, make, year, q, goCars]);

  useEffect(() => {
    if (category !== 'cars') return;
    if (skipCarsAuto.current) {
      skipCarsAuto.current = false;
      return;
    }
    if (carsTextTimer.current) clearTimeout(carsTextTimer.current);
    carsTextTimer.current = setTimeout(() => {
      goCars({ make, year, q });
    }, TEXT_DEBOUNCE_MS);
    return () => {
      if (carsTextTimer.current) clearTimeout(carsTextTimer.current);
    };
  }, [make, year, q, category, goCars]);

  useEffect(() => {
    if (category !== 'plates' || carsOnly) return;
    if (skipPlatesAuto.current) {
      skipPlatesAuto.current = false;
      return;
    }
    if (platesTextTimer.current) clearTimeout(platesTextTimer.current);
    platesTextTimer.current = setTimeout(() => {
      goPlates({ code: plateCode, digits: plateDigits, q: plateQ });
    }, TEXT_DEBOUNCE_MS);
    return () => {
      if (platesTextTimer.current) clearTimeout(platesTextTimer.current);
    };
  }, [plateCode, plateDigits, plateQ, category, carsOnly, goPlates]);

  function selectTab(tab: Category) {
    setCategory(tab);
    if (tab === 'plates') {
      skipPlatesAuto.current = true;
      goPlates({ code: plateCode, digits: plateDigits, q: plateQ }, false);
    } else {
      skipCarsAuto.current = true;
      goCars({ make, year, q }, false);
    }
  }

  function changeMake(value: string) {
    if (carsTextTimer.current) clearTimeout(carsTextTimer.current);
    const nextYears = facets ? yearsForMake(facets, value).map(String) : [];
    const nextYear = year && nextYears.includes(year) ? year : '';
    goCars({ make: value, year: nextYear, q });
    skipCarsAuto.current = true;
    setMake(value);
    setYear(nextYear);
  }

  function changeYear(value: string) {
    if (carsTextTimer.current) clearTimeout(carsTextTimer.current);
    goCars({ make, year: value, q });
    skipCarsAuto.current = true;
    setYear(value);
  }

  function changePlateCode(value: string) {
    if (platesTextTimer.current) clearTimeout(platesTextTimer.current);
    goPlates({ code: value, digits: plateDigits, q: plateQ });
    skipPlatesAuto.current = true;
    setPlateCode(value);
  }

  function changePlateDigits(value: PlateDigitLength | '') {
    if (platesTextTimer.current) clearTimeout(platesTextTimer.current);
    goPlates({ code: plateCode, digits: value, q: plateQ });
    skipPlatesAuto.current = true;
    setPlateDigits(value);
  }

  const tabs: { id: Category; label: string }[] = carsOnly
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
      {isFiltering && (
        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 rounded-b-2xl bg-accent/15 py-1 text-[10px] font-semibold text-accent"
          aria-live="polite"
        >
          <Loader2 className="h-3 w-3 animate-spin" />
          {isEn ? 'Filtering…' : 'جارٍ الفلترة…'}
        </span>
      )}

      {tabs.length > 0 && (
        <div className="flex border-b border-accent/15" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              onClick={() => selectTab(tab.id)}
              className={`flex-1 px-3 py-3.5 text-sm font-semibold tracking-[0.08em] transition sm:text-base ${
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

      {category === 'cars' ? (
        <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          <div className="block text-start">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              {t('filterMake')}
            </span>
            <MakeLogoSelect
              value={make}
              options={makeOptions}
              allLabel={isEn ? 'Cars' : 'السيارات'}
              allOptionLabel={isEn ? 'All cars' : 'كل السيارات'}
              searchLabel={isEn ? 'Search makes…' : 'ابحث عن ماركة…'}
              emptyLabel={isEn ? 'No matching make' : 'لا توجد ماركة مطابقة'}
              onChange={changeMake}
            />
          </div>
          <label className="block text-start">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              {t('filterYear')}
            </span>
            <select
              value={yearSelectValue}
              onChange={(e) => changeYear(e.target.value)}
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
          <label className="block text-start">
            <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              <Search className="h-3 w-3" />
              {t('searchLabel')}
            </span>
            <input
              value={q}
              onChange={(e) => {
                skipCarsAuto.current = false;
                setQ(e.target.value);
              }}
              placeholder={t('searchPlaceholder')}
              className={field}
            />
          </label>
        </div>
      ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          <label className="block text-start">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
              {platesT('filterCode')}
            </span>
            <select
              value={plateCode}
              onChange={(e) => changePlateCode(e.target.value)}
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
                changePlateDigits(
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
              onChange={(e) => {
                skipPlatesAuto.current = false;
                setPlateQ(e.target.value);
              }}
              placeholder={platesT('filterNumberPlaceholder')}
              className={field}
              dir="ltr"
            />
          </label>
        </div>
      )}
    </div>
  );
}
