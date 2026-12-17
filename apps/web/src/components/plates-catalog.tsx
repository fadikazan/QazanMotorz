'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, Hash, RotateCcw, Search } from 'lucide-react';
import { PlateCard, type PlateBundleCar } from '@/components/plate-card';
import {
  DIGIT_LENGTH_OPTIONS,
  PLATE_CODES,
  digitLengthLabel,
  filterPlates,
  samplePlates,
  sortPlates,
  type PlateDigitLength,
  type PlateListing,
  type PlateSort,
} from '@/lib/plates';
import { getCars, getCatalogPlates } from '@/lib/api';

function parseDigitsParam(v: string | null): PlateDigitLength | '' {
  if (!v) return '';
  const n = Number(v);
  if (n === 2 || n === 3 || n === 4 || n === 5) return n;
  return '';
}

export function PlatesCatalog() {
  const t = useTranslations('plates');
  const locale = useLocale();
  const isEn = locale === 'en';
  const searchParams = useSearchParams();

  const [sort, setSort] = useState<PlateSort>('newest');
  const [code, setCode] = useState('');
  const [query, setQuery] = useState('');
  const [digitLength, setDigitLength] = useState<PlateDigitLength | ''>('');
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');
  const [bundleByPlate, setBundleByPlate] = useState<Record<string, PlateBundleCar>>({});
  const [catalog, setCatalog] = useState<PlateListing[]>(samplePlates);

  // مزامنة الفلاتر مع رابط البحث عند كل انتقال/إعادة بحث من الرئيسية
  useEffect(() => {
    setCode(searchParams.get('code') || '');
    setQuery(searchParams.get('q') || '');
    setDigitLength(parseDigitsParam(searchParams.get('digits')));
    setPriceFrom(searchParams.get('from') || '');
    setPriceTo(searchParams.get('to') || '');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    getCatalogPlates()
      .then((list) => {
        if (!cancelled) setCatalog(list);
      })
      .catch(() => {
        if (!cancelled) setCatalog([]);
      });
    getCars({ bundleActive: 'true', status: 'available', limit: '48' })
      .then((res) => {
        if (cancelled) return;
        const map: Record<string, PlateBundleCar> = {};
        for (const car of res.data) {
          if (car.bundleActive && car.bundlePlateId && car.cashPrice > 0 && car.bundlePrice != null && car.bundlePrice > 0) {
            map[car.bundlePlateId] = {
              id: car.id,
              title: car.title,
              bundlePrice: car.bundlePrice,
              currency: car.currency,
            };
          }
        }
        setBundleByPlate(map);
      })
      .catch(() => {
        if (!cancelled) setBundleByPlate({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const plates = useMemo(() => {
    const filtered = filterPlates(catalog, {
      code,
      query,
      digitLength,
      priceFrom: priceFrom === '' ? '' : Number(priceFrom),
      priceTo: priceTo === '' ? '' : Number(priceTo),
    });
    return sortPlates(filtered, sort);
  }, [catalog, code, query, digitLength, priceFrom, priceTo, sort]);

  const sorts: { id: PlateSort; label: string }[] = [
    { id: 'newest', label: t('sortNewest') },
    { id: 'oldest', label: t('sortOldest') },
    { id: 'price-high', label: t('sortPriceHigh') },
    { id: 'price-low', label: t('sortPriceLow') },
  ];

  function resetFilters() {
    setCode('');
    setQuery('');
    setDigitLength('');
    setPriceFrom('');
    setPriceTo('');
    setSort('newest');
  }

  const hasActiveFilters =
    Boolean(code) || Boolean(query.trim()) || Boolean(digitLength) || Boolean(priceFrom) || Boolean(priceTo);
  const showNotFound = hasActiveFilters && plates.length === 0;
  const queryLabel = query.trim();

  const field =
    'box-border h-11 w-full rounded-xl border border-foreground/25 bg-surface px-3 text-sm font-medium text-foreground outline-none transition focus:border-accent';
  const labelCls = 'flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-foreground/55';

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-accent">
            <Hash className="h-3.5 w-3.5" />
            {t('eyebrow')}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold text-foreground md:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/65">{t('subtitle')}</p>
        </div>
        <p className="rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-bold text-accent">
          {t('results', { count: plates.length })}
        </p>
      </div>

      {showNotFound && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-foreground/25 bg-surface-soft px-4 py-3.5 text-foreground"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-foreground/70" aria-hidden />
          <div className="min-w-0">
            <p className="font-bold text-foreground">{t('notFoundTitle')}</p>
            <p className="mt-0.5 text-sm text-foreground/75">
              {queryLabel ? t('notFoundWithQuery', { query: queryLabel }) : t('noResults')}
            </p>
            <p className="mt-1 text-xs text-foreground/50">{t('notFoundHint')}</p>
          </div>
        </div>
      )}

      <div className="mb-8 rounded-2xl border border-accent/20 bg-surface-soft p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-foreground">{t('filters')}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:opacity-80"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('reset')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <label className={labelCls}>
            {t('filterCode')}
            <select value={code} onChange={(e) => setCode(e.target.value)} className={field}>
              <option value="">{t('codeAll')}</option>
              {PLATE_CODES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className={labelCls}>
            {t('filterNumber')}
            <span className="relative block w-full">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('filterNumberPlaceholder')}
                className={`${field} ps-9 ${showNotFound && queryLabel ? 'border-foreground/50 focus:border-foreground' : ''}`}
                dir="ltr"
                autoComplete="off"
                aria-invalid={showNotFound && Boolean(queryLabel)}
              />
            </span>
          </label>

          <label className={labelCls}>
            {t('filterDigits')}
            <select
              value={digitLength}
              onChange={(e) =>
                setDigitLength(e.target.value ? (Number(e.target.value) as PlateDigitLength) : '')
              }
              className={field}
            >
              <option value="">{t('digitsAll')}</option>
              {DIGIT_LENGTH_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {digitLengthLabel(n, isEn)}
                </option>
              ))}
            </select>
          </label>

          <label className={labelCls}>
            {t('priceFrom')}
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={priceFrom}
              onChange={(e) => setPriceFrom(e.target.value)}
              placeholder="0"
              className={field}
              dir="ltr"
            />
          </label>

          <label className={labelCls}>
            {t('priceTo')}
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={priceTo}
              onChange={(e) => setPriceTo(e.target.value)}
              placeholder="∞"
              className={field}
              dir="ltr"
            />
          </label>

          <label className={labelCls}>
            {t('sortBy')}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as PlateSort)}
              className={field}
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {plates.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {plates.map((plate) => (
            <PlateCard
              key={plate.id}
              plate={plate}
              bundleCar={bundleByPlate[plate.id] ?? null}
            />
          ))}
        </div>
      ) : (
        <div className="glass-shade rounded-2xl border border-dashed border-accent/25 py-14 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-foreground/60" aria-hidden />
          <p className="mt-3 text-lg font-bold text-foreground">{t('notFoundTitle')}</p>
          <p className="mt-1 text-sm text-foreground/65">
            {queryLabel ? t('notFoundWithQuery', { query: queryLabel }) : t('noResults')}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-surface px-4 py-2 text-sm font-semibold text-accent hover:bg-surface-soft"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('reset')}
            </button>
          )}
        </div>
      )}

    </div>
  );
}
