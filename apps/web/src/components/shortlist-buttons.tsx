'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { Heart, Scale, X } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import {
  COMPARE_MAX,
  clearCompare,
  toggleCompare,
  toggleSaved,
  useCompareIds,
  useSavedCars,
  type SavedCar,
} from '@/lib/shortlist';

type Props = {
  id: string;
  car: Omit<SavedCar, 'savedAt'>;
  /** compact: أيقونات على الكرت — full: أزرار بنص في صفحة السيارة */
  variant?: 'compact' | 'full';
  onSaved?: () => void;
};

export function ShortlistButtons({ id, car, variant = 'compact', onSaved }: Props) {
  const isEn = useLocale() === 'en';
  const saved = Boolean(useSavedCars()[id]);
  const comparing = useCompareIds().includes(id);
  const [full, setFull] = useState(false);

  const save = () => {
    if (toggleSaved(id, car)) onSaved?.();
  };
  const compare = () => {
    const ok = toggleCompare(id);
    setFull(!ok);
    if (!ok) setTimeout(() => setFull(false), 2500);
  };

  const saveLabel = saved ? (isEn ? 'In garage' : 'في كراجك') : isEn ? 'Save to garage' : 'أضف إلى كراجك';
  const compareLabel = full
    ? isEn
      ? `Max ${COMPARE_MAX} cars`
      : `الحد ${COMPARE_MAX} سيارات`
    : comparing
      ? isEn
        ? 'In compare'
        : 'بالمقارنة'
      : isEn
        ? 'Compare'
        : 'قارن';

  if (variant === 'full') {
    const btn =
      'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-bold transition';
    return (
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={save}
          aria-pressed={saved}
          className={`${btn} ${saved ? 'border-attention bg-attention/15 text-attention' : 'border-accent/30 text-foreground/80 hover:border-accent'}`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          {saveLabel}
        </button>
        <button
          type="button"
          onClick={compare}
          aria-pressed={comparing}
          className={`${btn} ${comparing ? 'border-accent bg-accent/15 text-accent' : 'border-accent/30 text-foreground/80 hover:border-accent'}`}
        >
          <Scale className="h-4 w-4" />
          {compareLabel}
        </button>
      </div>
    );
  }

  const icon =
    'inline-flex h-9 w-9 items-center justify-center rounded-xl border transition';
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        onClick={save}
        aria-pressed={saved}
        aria-label={saveLabel}
        title={saveLabel}
        className={`${icon} ${saved ? 'border-attention bg-attention/15 text-attention' : 'border-accent/30 text-foreground/70 hover:text-accent'}`}
      >
        <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
      </button>
      <button
        type="button"
        onClick={compare}
        aria-pressed={comparing}
        aria-label={compareLabel}
        title={compareLabel}
        className={`${icon} ${comparing ? 'border-accent bg-accent/15 text-accent' : full ? 'border-rose-400 text-rose-300' : 'border-accent/30 text-foreground/70 hover:text-accent'}`}
      >
        <Scale className="h-4 w-4" />
      </button>
    </div>
  );
}

/** شريط عائم يظهر عند اختيار سيارات للمقارنة */
export function CompareBar() {
  const isEn = useLocale() === 'en';
  const ids = useCompareIds();
  const path = usePathname();
  if (!ids.length || path === '/compare') return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-20">
      <div className="flex items-center gap-2 rounded-2xl border border-accent/40 bg-panel/95 p-1.5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur">
        <Link
          href="/compare"
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-black"
        >
          <Scale className="h-4 w-4" />
          {isEn ? `Compare (${ids.length})` : `قارن (${ids.length})`}
        </Link>
        <button
          type="button"
          onClick={clearCompare}
          aria-label={isEn ? 'Clear' : 'مسح'}
          className="rounded-lg p-2 text-foreground/60 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
