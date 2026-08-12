'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { PlateCard } from '@/components/plate-card';
import type { PlateListing } from '@/lib/plates';

const INITIAL = 8;

type Props = {
  plates: PlateListing[];
  /** عند الفلترة: اعرض الكل من البداية بدون زر توسيع */
  showAllInitially?: boolean;
  title: string;
  resultLabel?: string;
};

export function HomePlatesSection({
  plates,
  showAllInitially = false,
  title,
  resultLabel,
}: Props) {
  const t = useTranslations('plates');
  const locale = useLocale();
  const isEn = locale === 'en';
  const [expanded, setExpanded] = useState(showAllInitially);

  const visible = useMemo(() => {
    if (expanded || showAllInitially) return plates;
    return plates.slice(0, INITIAL);
  }, [expanded, plates, showAllInitially]);

  const canExpand = !showAllInitially && plates.length > INITIAL;
  const remaining = Math.max(0, plates.length - INITIAL);

  return (
    <div id="home-plates">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            {title}
          </h2>
          {resultLabel != null && (
            <p className="mt-2 text-sm text-foreground/55">{resultLabel}</p>
          )}
        </div>
        {canExpand && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-sm font-semibold tracking-wide text-accent hover:opacity-80"
          >
            {expanded
              ? isEn
                ? 'Show less'
                : 'عرض أقل'
              : isEn
                ? `View all (${plates.length})`
                : `عرض الكل (${plates.length})`}
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((plate) => (
            <PlateCard key={plate.id} plate={plate} />
          ))}
        </div>
      ) : (
        <p className="glass-shade rounded-2xl border border-dashed border-accent/25 py-16 text-center text-foreground/70">
          {isEn ? 'No plates match these filters.' : 'لا توجد أرقام مطابقة لهذا الفلتر.'}
        </p>
      )}

      {canExpand && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="glass-shade inline-flex rounded-full border border-accent/30 px-10 py-3.5 text-sm font-bold tracking-wide text-foreground hover:border-accent/55"
          >
            {expanded
              ? isEn
                ? 'Show fewer plates'
                : 'عرض أرقام أقل'
              : remaining > 0
                ? isEn
                  ? `More special plates (+${remaining})`
                  : `${t('homeMore')} (+${remaining})`
                : t('homeMore')}
          </button>
        </div>
      )}
    </div>
  );
}
