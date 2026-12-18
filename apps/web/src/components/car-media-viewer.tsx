'use client';

import Image from 'next/image';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageIcon,
  PlayCircle,
  RotateCcw,
  Video,
  View,
  X,
} from 'lucide-react';
import { Vr360Player } from '@/components/vr360-player';
import { SoldBadge, SoldUiShell } from '@/components/sold-badge';

function isLocalUpload(src: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(src);
}

export type MediaTab = 'photos' | 'video' | 'vr360' | 'video360' | 'spin360';

type Props = {
  title: string;
  cover: string;
  gallery: string[];
  video?: string;
  /** فيديو VR 360° equirectangular مستضاف على الموقع */
  vr360?: string;
  /** فيديو تدوير خارجي 360 (حلقة) */
  video360?: string;
  /** إطارات سحب تدوير خارجي */
  spin360?: string[];
  badge?: string;
  year?: number;
  isEn?: boolean;
  sold?: boolean;
};

export function CarMediaViewer({
  title,
  cover,
  gallery,
  video,
  vr360,
  video360,
  spin360,
  badge,
  year,
  isEn = false,
  sold = false,
}: Props) {
  const photos = gallery.length ? gallery : cover ? [cover] : [];
  const frames = spin360 && spin360.length >= 2 ? spin360 : [];
  const hasPhotos = photos.length > 0;
  const hasVideo = Boolean(video);
  const hasVr360 = Boolean(vr360);
  const hasVideo360 = Boolean(video360);
  const hasDrag360 = frames.length >= 2;

  const tabs = useMemo(() => {
    const list: { id: MediaTab; label: string; icon: typeof ImageIcon }[] = [];
    if (hasPhotos) list.push({ id: 'photos', label: isEn ? 'Photos' : 'صور', icon: ImageIcon });
    if (hasVideo) list.push({ id: 'video', label: isEn ? 'Video' : 'فيديو', icon: Video });
    if (hasVr360) list.push({ id: 'vr360', label: isEn ? 'VR 360°' : 'VR 360°', icon: View });
    if (hasVideo360) list.push({ id: 'video360', label: isEn ? 'Spin video' : 'فيديو تدوير', icon: PlayCircle });
    if (hasDrag360) list.push({ id: 'spin360', label: isEn ? 'Spin' : 'تدوير', icon: RotateCcw });
    return list;
  }, [hasPhotos, hasVideo, hasVr360, hasVideo360, hasDrag360, isEn]);

  const defaultTab = tabs[0]?.id ?? 'photos';
  const [tab, setTab] = useState<MediaTab>(defaultTab);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [frame, setFrame] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [portalReady, setPortalReady] = useState(false);

  const dragRef = useRef<{ x: number; frame: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const thumbBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setActive(0);
    setFrame(0);
    setLightbox(false);
    setTab(defaultTab);
    setAutoSpin(true);
  }, [title, cover, defaultTab]);

  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab(defaultTab);
  }, [tabs, tab, defaultTab]);

  useEffect(() => {
    if (tab !== 'spin360' || !autoSpin || frames.length < 2) return;
    const id = window.setInterval(() => {
      setFrame((f) => (f + 1) % frames.length);
    }, 80);
    return () => window.clearInterval(id);
  }, [tab, autoSpin, frames.length]);

  useEffect(() => {
    if (!lightbox) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  const count = photos.length;
  const safeActive = count > 0 ? ((active % count) + count) % count : 0;

  // اضبط الفهرس إذا تغيّر عدد الصور
  useEffect(() => {
    if (count <= 0) {
      setActive(0);
      return;
    }
    setActive((i) => (i >= count ? 0 : i));
  }, [count]);

  // عند التنقل بالأسهم: مرّر شريط المصغّرات لإظهار الصورة الحالية
  useEffect(() => {
    if (tab !== 'photos' || count <= 1) return;
    const strip = thumbsRef.current;
    const el = thumbBtnRefs.current[safeActive];
    if (!strip || !el) return;
    const stripRect = strip.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const delta =
      elRect.left + elRect.width / 2 - (stripRect.left + stripRect.width / 2);
    strip.scrollBy({ left: delta, behavior: 'smooth' });
  }, [safeActive, tab, count]);

  const go = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setActive((i) => {
        const cur = ((i % count) + count) % count;
        return (cur + delta + count) % count;
      });
    },
    [count],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;

      if (e.key === 'Escape' && lightbox) {
        e.preventDefault();
        setLightbox(false);
        return;
      }

      if (tab !== 'photos' || count <= 1) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const next = isEn ? e.key === 'ArrowRight' : e.key === 'ArrowLeft';
      go(next ? 1 : -1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count, go, isEn, lightbox, tab]);

  function onPointerDown(clientX: number) {
    setAutoSpin(false);
    dragRef.current = { x: clientX, frame };
  }

  function onPointerMove(clientX: number) {
    if (!dragRef.current || frames.length < 2) return;
    const dx = clientX - dragRef.current.x;
    const step = 14;
    const steps = Math.trunc(dx / step);
    if (steps === 0) return;
    dragRef.current.x += steps * step;
    setFrame((f) => {
      let next = (f - steps) % frames.length;
      if (next < 0) next += frames.length;
      return next;
    });
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  const currentPhoto = photos[safeActive] ?? cover;
  const showTabs = tabs.length > 1;

  if (!hasPhotos && !hasVideo && !hasVr360 && !hasVideo360 && !hasDrag360) {
    return null;
  }

  return (
    <div
      className="relative min-w-0 bg-surface-soft p-3 sm:p-5 outline-none"
      tabIndex={0}
      role="region"
      aria-label={isEn ? 'Vehicle media gallery' : 'معرض وسائط السيارة'}
    >
      <SoldUiShell sold={sold}>
      {showTabs && (
        <div className="mb-3 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  on
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-accent/25 bg-surface text-foreground/70 hover:border-accent/50 hover:text-accent'
                }`}
                aria-pressed={on}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      )}

      {tab === 'photos' && hasPhotos && (
        <>
          <div className="relative">
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface text-start"
              aria-label={isEn ? 'Open photo fullscreen' : 'تكبير الصورة للمشاهدة'}
            >
              <Image
                src={currentPhoto}
                alt={`${title} — ${safeActive + 1}/${count}`}
                fill
                priority
                unoptimized={isLocalUpload(currentPhoto)}
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
                sizes="(max-width:1024px) 100vw, 50vw"
              />
              <div className="absolute start-3 top-3 z-[1] flex flex-wrap gap-2">
                {badge && !sold && (
                  <span className="rounded-full border border-[#f0a183]/70 bg-attention/90 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                    {badge}
                  </span>
                )}
                {year != null && (
                  <span className="rounded-full border border-ink bg-surface-soft px-3 py-1 text-xs font-semibold text-ink">
                    {year}
                  </span>
                )}
              </div>
              <span className="absolute bottom-3 start-3 z-[1] inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface/85 px-3 py-1.5 text-[11px] font-semibold text-accent backdrop-blur">
                <Expand className="h-3.5 w-3.5" />
                {isEn ? 'Enlarge' : 'تكبير'}
              </span>
              {count > 1 && (
                <span className="absolute bottom-3 end-3 z-[1] rounded-full border border-accent/30 bg-surface/80 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-foreground backdrop-blur">
                  <bdi dir="ltr">
                    {safeActive + 1} / {count}
                  </bdi>
                </span>
              )}
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(isEn ? -1 : 1)}
                  className="absolute start-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-accent/40 bg-surface/80 text-foreground backdrop-blur transition hover:border-accent hover:text-accent"
                  aria-label={isEn ? 'Previous photo' : 'الصورة السابقة'}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(isEn ? 1 : -1)}
                  className="absolute end-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-accent/40 bg-surface/80 text-foreground backdrop-blur transition hover:border-accent hover:text-accent"
                  aria-label={isEn ? 'Next photo' : 'الصورة التالية'}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] text-foreground/50">
                  {isEn
                    ? 'Click photo to enlarge · ← → to browse'
                    : 'اضغط الصورة للتكبير · أسهم ← → للتنقّل'}
                </p>
                <button
                  type="button"
                  onClick={() => setGridOpen(true)}
                  className="shrink-0 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent hover:bg-accent/20"
                >
                  {isEn ? `View all (${count})` : `عرض الكل (${count})`}
                </button>
              </div>
              <div
                ref={thumbsRef}
                className="mt-2 flex min-w-0 max-w-full gap-2 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 touch-pan-x [scrollbar-width:thin]"
              >
                {photos.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    ref={(el) => {
                      thumbBtnRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => setActive(i)}
                    onDoubleClick={() => {
                      setActive(i);
                      setLightbox(true);
                    }}
                    aria-label={`${isEn ? 'Photo' : 'صورة'} ${i + 1}`}
                    aria-current={i === safeActive}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      i === safeActive
                        ? 'border-accent opacity-100 ring-2 ring-accent/30'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      unoptimized={isLocalUpload(src)}
                      className="object-cover"
                      sizes="96px"
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'video' && video && (
        <div className="relative overflow-hidden rounded-2xl bg-black">
          <video
            key={video}
            className="aspect-[4/3] w-full object-contain"
            controls
            playsInline
            preload="metadata"
            poster={cover || undefined}
          >
            <source src={video} type="video/mp4" />
            {isEn ? 'Your browser does not support video.' : 'المتصفح لا يدعم تشغيل الفيديو.'}
          </video>
          <div className="pointer-events-none absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface/85 px-3 py-1 text-[11px] font-semibold text-accent backdrop-blur">
            <PlayCircle className="h-3.5 w-3.5" />
            {isEn ? 'Vehicle video' : 'فيديو المركبة'}
          </div>
        </div>
      )}

      {tab === 'vr360' && vr360 && (
        <Vr360Player key={vr360} src={vr360} poster={cover || undefined} title={title} isEn={isEn} />
      )}

      {tab === 'video360' && video360 && (
        <div className="relative overflow-hidden rounded-2xl bg-black">
          <video
            key={video360}
            className="aspect-[4/3] w-full object-contain"
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={cover || undefined}
          >
            <source src={video360} type="video/mp4" />
            {isEn ? 'Your browser does not support video.' : 'المتصفح لا يدعم تشغيل الفيديو.'}
          </video>
          <div className="pointer-events-none absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface/85 px-3 py-1 text-[11px] font-semibold text-accent backdrop-blur">
            <RotateCcw className="h-3.5 w-3.5" />
            {isEn ? 'Exterior spin video' : 'فيديو تدوير خارجي'}
          </div>
        </div>
      )}

      {tab === 'spin360' && hasDrag360 && (
        <div className="relative">
          <div
            ref={stageRef}
            className="relative aspect-[4/3] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-2xl bg-surface"
            onMouseDown={(e) => onPointerDown(e.clientX)}
            onMouseMove={(e) => {
              if (e.buttons === 1) onPointerMove(e.clientX);
            }}
            onMouseUp={onPointerUp}
            onMouseLeave={onPointerUp}
            onTouchStart={(e) => onPointerDown(e.touches[0]?.clientX ?? 0)}
            onTouchMove={(e) => onPointerMove(e.touches[0]?.clientX ?? 0)}
            onTouchEnd={onPointerUp}
            role="img"
            aria-label={isEn ? '360 degree view — drag to rotate' : 'عرض 360 درجة — اسحب للتدوير'}
          >
            {frames.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                priority={Math.abs(i - frame) <= 1}
                className={`object-cover transition-opacity duration-75 ${
                  i === frame ? 'opacity-100' : 'opacity-0'
                }`}
                sizes="(max-width:1024px) 100vw, 50vw"
              />
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/55 to-transparent p-4 pt-12">
              <p className="text-center text-xs font-semibold text-white">
                {isEn ? 'Drag left/right to rotate · 360°' : 'اسحب يميناً/يساراً للتدوير · 360°'}
              </p>
            </div>
            <span className="absolute start-3 top-3 rounded-full border border-accent/40 bg-surface/85 px-3 py-1 text-[11px] font-bold text-accent backdrop-blur">
              360° · {frame + 1}/{frames.length}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoSpin((v) => !v)}
              className="rounded-full border border-accent/35 bg-surface px-3 py-1.5 text-xs font-semibold text-accent transition hover:border-accent"
            >
              {autoSpin
                ? isEn
                  ? 'Pause auto-spin'
                  : 'إيقاف التدوير التلقائي'
                : isEn
                  ? 'Auto-spin'
                  : 'تدوير تلقائي'}
            </button>
            <input
              type="range"
              min={0}
              max={frames.length - 1}
              value={frame}
              onChange={(e) => {
                setAutoSpin(false);
                setFrame(Number(e.target.value));
              }}
              className="h-2 flex-1 accent-[var(--color-accent,#3de7ff)]"
              aria-label={isEn ? 'Rotate angle' : 'زاوية التدوير'}
            />
          </div>
        </div>
      )}

      </SoldUiShell>
      {sold && (
        <div className="pointer-events-none absolute inset-4 z-30 sm:inset-5">
          <SoldBadge />
        </div>
      )}

      {portalReady &&
        gridOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9998] overflow-y-auto bg-[#000]"
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'All photos' : 'كل الصور'}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#000] px-4 py-3">
              <span className="text-sm font-bold text-white">
                {isEn ? `All photos (${count})` : `كل الصور (${count})`}
              </span>
              <button
                type="button"
                onClick={() => setGridOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
                aria-label={isEn ? 'Close' : 'إغلاق'}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 px-3 pb-6 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((src, i) => (
                <button
                  key={`grid-${src}-${i}`}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setGridOpen(false);
                    setLightbox(true);
                  }}
                  className="relative aspect-[4/3] overflow-hidden rounded-lg"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}

      {portalReady &&
        lightbox &&
        tab === 'photos' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex flex-col bg-[#000]"
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Enlarged photo view' : 'عرض الصورة مكبرة'}
            onClick={() => setLightbox(false)}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <span
                dir="ltr"
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur"
              >
                {safeActive + 1} / {count}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox(false);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                aria-label={isEn ? 'Close' : 'إغلاق'}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center pb-2 sm:px-16 sm:pb-3">
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      go(isEn ? -1 : 1);
                    }}
                    className="absolute start-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur transition hover:border-accent hover:text-accent sm:start-5"
                    aria-label={isEn ? 'Previous photo' : 'الصورة السابقة'}
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      go(isEn ? 1 : -1);
                    }}
                    className="absolute end-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur transition hover:border-accent hover:text-accent sm:end-5"
                    aria-label={isEn ? 'Next photo' : 'الصورة التالية'}
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                </>
              )}

              <div
                className="relative flex h-full w-full max-w-6xl items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                {/* img عادي بدل fill — يظهر كاملاً داخل الشاشة بدون قص أو تسريب */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentPhoto}
                  alt={`${title} — ${safeActive + 1}/${count}`}
                  className={`h-full w-full object-contain select-none ${sold ? 'car-sold-desaturate' : ''}`}
                  draggable={false}
                />
                {sold && <SoldBadge />}
              </div>
            </div>

            {count > 1 && (
              <div
                className="shrink-0 px-4 pb-4 sm:px-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                  {photos.map((src, i) => (
                    <button
                      key={`lb-${src}-${i}`}
                      type="button"
                      onClick={() => setActive(i)}
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                        i === safeActive
                          ? 'border-accent'
                          : 'border-white/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" draggable={false} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
