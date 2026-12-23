'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CarImage } from '@/components/car-image';
import { useLocale, useTranslations } from 'next-intl';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  X,
  Volume2,
  VolumeX,
  Instagram,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/navigation';
import type { TempCarAd } from '@/lib/temp-car-ads';
import { InstagramHandle } from '@/components/instagram-handle';

const STORY_MS = 4500;

/** واجهة قازان موتورز للزوار — بروفايل + ستوريز + عارض */
export function CarsHighlight({
  cars,
  variant = 'full',
}: {
  cars: TempCarAd[];
  /** stories = صف الدوائر فقط (تحت البحث) */
  variant?: 'full' | 'stories';
}) {
  const t = useTranslations('home');
  const locale = useLocale();
  const isEn = locale === 'en';
  const storiesOnly = variant === 'stories';

  const [mode, setMode] = useState<'closed' | 'story'>('closed');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const touchX = useRef<number | null>(null);

  const car = cars[index];
  const count = cars.length;

  const titleOf = useCallback((c: TempCarAd) => `${c.makeEn} ${c.modelEn}`, []);

  const openStory = (i: number) => {
    setIndex(i);
    setMode('story');
    const c = cars[i];
    if (c) setSeen((s) => ({ ...s, [c.id]: true }));
  };

  const close = () => setMode('closed');

  const go = useCallback(
    (dir: 1 | -1) => {
      if (count < 1) return;
      setIndex((i) => {
        const next = i + dir;
        if (next < 0 || next >= count) {
          close();
          return i;
        }
        const c = cars[next];
        if (c) setSeen((s) => ({ ...s, [c.id]: true }));
        return next;
      });
    },
    [cars, count],
  );

  useEffect(() => {
    if (mode !== 'story' || paused || !car) return;
    const id = window.setTimeout(() => go(1), STORY_MS);
    return () => window.clearTimeout(id);
  }, [mode, paused, car, index, go]);

  useEffect(() => {
    if (mode === 'closed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(isEn ? -1 : 1);
      if (e.key === 'ArrowRight') go(isEn ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, go, isEn]);

  useEffect(() => {
    if (mode === 'closed') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mode]);

  if (count === 0) return null;

  function onTouchStart(e: React.TouchEvent) {
    touchX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current == null) return;
    const x = e.changedTouches[0]?.clientX ?? touchX.current;
    const dx = x - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    if (isEn) go(dx < 0 ? 1 : -1);
    else go(dx < 0 ? -1 : 1);
  }

  return (
    <section
      className={
        storiesOnly
          ? 'w-full bg-transparent py-6 md:py-8'
          : 'border-t border-foreground/10 bg-surface py-10 md:py-14'
      }
    >
      <div className={`mx-auto px-0 sm:px-4 ${storiesOnly ? 'max-w-4xl' : 'max-w-lg'}`}>
        {!storiesOnly && (
          <div className="mb-5 flex items-center gap-5 px-4 sm:px-0">
            <span className="relative h-[104px] w-[104px] shrink-0 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[3px]">
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-surface p-[3px]">
                <Image
                  src="/brand/instagram/qazan-avatar-story.png"
                  alt="Qazan Motors"
                  width={98}
                  height={98}
                  className="h-full w-full rounded-full object-cover object-top"
                  priority
                />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <InstagramHandle
                  as="h2"
                  showAt={false}
                  className="text-lg font-semibold text-foreground"
                  badgeClassName="h-[18px] w-[18px]"
                />
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1 text-xs font-bold text-black"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  {isEn ? 'Follow' : 'متابعة'}
                </a>
              </div>
              <div className="mt-3 flex gap-5 text-sm text-foreground">
              <p>
                <span className="font-bold">{count}</span>{' '}
                <span className="text-foreground/60">{isEn ? 'stories' : 'ستوريز'}</span>
              </p>
              <p>
                <span className="font-bold">{isEn ? 'Cars' : 'سيارات'}</span>{' '}
                <span className="text-foreground/60">{isEn ? 'showroom' : 'معرض'}</span>
              </p>
              </div>
              <p className="mt-2 text-sm font-semibold text-foreground">Qazan Motors</p>
              <p className="text-xs text-foreground/55">{t('highlightSubtitle')}</p>
            </div>
          </div>
        )}

        {/* ستوريز فقط */}
        <div
          className={`flex gap-3.5 overflow-x-auto pb-2 ${storiesOnly ? 'justify-start px-1 sm:justify-center sm:px-0' : 'px-4 sm:px-0'}`}
        >
          {cars.map((c, i) => {
            const viewed = seen[c.id];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => openStory(i)}
                className="flex w-[92px] shrink-0 flex-col items-center gap-1.5 opacity-85 transition hover:opacity-100"
              >
                <span
                  className={`rounded-full p-[2.5px] ${
                    viewed ? 'lux-story-ring-muted' : 'lux-story-ring'
                  }`}
                >
                  <span className="relative block overflow-hidden rounded-full border-2 border-black/40 bg-black/25 backdrop-blur-sm">
                    <CarImage
                      src={c.cover}
                      alt=""
                      width={84}
                      height={84}
                      className={`h-[84px] w-[84px] object-cover ${c.sold ? 'car-sold-desaturate' : ''}`}
                    />
                    {c.sold && (
                      <span className="sold-stamp-text absolute inset-0 flex items-center justify-center text-[12px] font-black uppercase tracking-wider text-white">
                        {isEn ? 'Sold' : 'مباع'}
                      </span>
                    )}
                  </span>
                </span>
                <span className="w-full truncate text-center text-[11px] font-medium text-foreground/80">
                  {isEn ? c.modelEn : c.model}
                </span>
              </button>
            );
          })}
        </div>

        <div className={`mt-4 text-center ${storiesOnly ? 'px-1' : 'px-4 sm:px-0'}`}>
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <Instagram className="h-4 w-4" />
            <InstagramHandle className="text-accent" badgeClassName="h-4 w-4" />
            <span>· {isEn ? 'Official Instagram' : 'إنستغرام الرسمي'}</span>
          </a>
        </div>
      </div>

      {mode === 'story' && car && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {mode === 'story' && (
            <div className="absolute inset-x-0 top-(--safe-top) z-20 flex gap-1 px-2 pt-3">
              {cars.map((c, i) => (
                <div key={c.id} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/30">
                  <div
                    className={`h-full bg-white ${
                      i < index
                        ? 'w-full'
                        : i > index
                          ? 'w-0'
                          : paused
                            ? 'w-0'
                            : 'ig-story-bar-active'
                    }`}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="absolute inset-x-0 top-(--safe-top) z-20 flex items-center gap-3 px-3 pb-3 pt-6">
            <span className="relative h-11 w-11 overflow-hidden rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[1.5px]">
              <span className="block h-full w-full overflow-hidden rounded-full border border-black bg-black">
                <Image
                  src="/brand/instagram/qazan-avatar-story.png"
                  alt=""
                  width={44}
                  height={44}
                  className="h-full w-full object-cover object-top"
                />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <InstagramHandle
                as="p"
                showAt={false}
                className="text-sm font-semibold text-white"
                badgeClassName="h-4 w-4"
              />
              <p className="truncate text-[11px] text-white/70">{titleOf(car)}</p>
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <button type="button" onClick={close} className="rounded-full p-1.5 text-white hover:bg-white/10">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div
            className="absolute inset-0 flex items-center justify-center"
            onMouseDown={() => setPaused(true)}
            onMouseUp={() => setPaused(false)}
            onTouchStartCapture={() => setPaused(true)}
            onTouchEndCapture={() => setPaused(false)}
          >
            <CarImage
              key={car.id}
              src={car.cover}
              alt={titleOf(car)}
              fill
              contain className={`object-contain ${car.sold ? 'car-sold-desaturate' : ''}`}
              sizes="100vw"
              priority
            />
            {car.sold && (
              <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <span className="sold-stamp-text text-5xl font-black uppercase tracking-[0.12em] text-white sm:text-6xl">
                  {isEn ? 'Sold' : 'مباع'}
                </span>
              </span>
            )}
            <button
              type="button"
              className="absolute inset-y-0 start-0 w-1/3"
              aria-label={isEn ? 'Previous' : 'السابق'}
              onClick={() => go(isEn ? -1 : 1)}
            />
            <button
              type="button"
              className="absolute inset-y-0 end-0 w-1/3"
              aria-label={isEn ? 'Next' : 'التالي'}
              onClick={() => go(isEn ? 1 : -1)}
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-4 pb-8 pt-16">
            <div className="mb-3 flex items-center gap-4 text-white">
              <button
                type="button"
                onClick={() => setLiked((l) => ({ ...l, [car.id]: !l[car.id] }))}
              >
                <Heart className={`h-7 w-7 ${liked[car.id] ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <MessageCircle className="h-7 w-7" />
              <Send className="h-7 w-7" />
              <div className="flex-1" />
              <Bookmark className="h-7 w-7" />
              <MoreHorizontal className="h-6 w-6 opacity-70" />
            </div>
            <p className="text-sm text-white">
              <InstagramHandle
                showAt={false}
                className="font-semibold text-white"
                badgeClassName="h-3.5 w-3.5"
              />{' '}
              <span className="text-white/85">
                {titleOf(car)} · {car.year}
                {car.sold ? ` · ${isEn ? 'Sold' : 'مباع'}` : ''}
              </span>
            </p>
            <Link
              href={`/cars/${car.slug}`}
              onClick={close}
              className="mt-3 inline-flex rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur hover:bg-white/25"
            >
              {t('highlightCta')}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
