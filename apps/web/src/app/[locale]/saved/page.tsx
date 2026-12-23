'use client';

import { CarImage } from '@/components/car-image';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { GarageShare } from '@/components/garage-share';
import { Heart, TrendingDown } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Money } from '@/components/money';
import { getCar } from '@/lib/api';
import { toggleSaved, useSavedCars } from '@/lib/shortlist';
import { PriceAlertPrompt } from '@/components/car-lead-actions';

type Live = { price: number; currency: string; status: string } | null;

export default function SavedCarsPage() {
  const isEn = useLocale() === 'en';
  const saved = useSavedCars();
  const ids = Object.keys(saved);
  const [live, setLive] = useState<Record<string, Live>>({});
  const requested = useRef(new Set<string>());

  useEffect(() => {
    for (const id of Object.keys(saved)) {
      if (requested.current.has(id)) continue;
      requested.current.add(id);
      getCar(id)
        .then((raw) =>
          setLive((prev) => ({
            ...prev,
            [id]: {
              price: Number(raw.cashPrice ?? 0),
              currency: String(raw.currency ?? 'JOD'),
              status: String(raw.status ?? ''),
            },
          })),
        )
        .catch(() => setLive((prev) => ({ ...prev, [id]: null })));
    }
  }, [saved]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold">
        <Heart className="h-7 w-7 text-attention" />
        {isEn ? 'Your garage' : 'كراجك'}
      </h1>
      <p className="mb-8 text-sm text-foreground/60">
        {isEn
          ? 'Saved on this device. We mark cars whose price dropped since you saved them.'
          : 'محفوظة على هذا الجهاز، ونعلّم السيارة إذا نزل سعرها من وقت ما حفظتها.'}
      </p>

      <GarageShare en={isEn} />
      {!ids.length ? (
        <div className="glass-shade rounded-2xl p-10 text-center">
          <p className="text-foreground/70">{isEn ? 'No saved cars yet.' : 'ما في سيارات محفوظة بعد.'}</p>
          <Link href="/inventory" className="mt-4 inline-block font-semibold text-accent underline">
            {isEn ? 'Browse cars' : 'تصفّح السيارات'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {ids.map((id) => {
            const s = saved[id]!;
            const now = live[id];
            const gone = now === null || now?.status === 'sold';
            const dropped = now && now.price > 0 && s.price > 0 && now.price < s.price;
            return (
              <div key={id} className="glass-shade flex gap-3 overflow-hidden rounded-2xl p-3">
                {s.cover && (
                  <CarImage width={400} height={300} sizes="128px" src={s.cover} alt={s.title} className="h-24 w-32 shrink-0 rounded-xl object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <Link href={`/inventory/${id}`} className="font-bold text-foreground hover:text-accent">
                    {s.title}
                  </Link>
                  <div className="mt-1 text-sm">
                    {gone ? (
                      <span className="text-foreground/55">{isEn ? 'No longer available' : 'لم تعد متاحة'}</span>
                    ) : now ? (
                      <span className="font-bold text-attention">
                        {now.price > 0 ? (
                          <Money amount={now.price} baseCurrency={now.currency} />
                        ) : isEn ? (
                          'On request'
                        ) : (
                          'عند الاستفسار'
                        )}
                      </span>
                    ) : (
                      <span className="text-foreground/40">…</span>
                    )}
                  </div>
                  {dropped && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
                      <TrendingDown className="h-3.5 w-3.5" />
                      {isEn ? 'Price dropped from ' : 'نزل السعر من '}
                      <Money amount={s.price} baseCurrency={now.currency} />
                    </p>
                  )}
                  {!gone && now && now.price > 0 && <PriceAlertPrompt carId={id} isEn={isEn} collapsed />}
                </div>
                <button
                  type="button"
                  onClick={() => toggleSaved(id, s)}
                  aria-label={isEn ? 'Remove' : 'إزالة'}
                  className="self-start rounded-lg p-2 text-attention hover:bg-attention/10"
                >
                  <Heart className="h-5 w-5 fill-current" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
