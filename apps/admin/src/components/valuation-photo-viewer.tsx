'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export type GalleryItem = { url: string; label: string };

export function ValuationPhotoStrip({
  title,
  urls,
  onOpenAt,
}: {
  title?: string;
  urls: string[];
  /** فهرس الصورة داخل المعرض الكامل */
  onOpenAt: (localIndex: number) => void;
}) {
  return (
    <div>
      {title ? (
        <p className="mb-2 text-xs font-bold text-slate-500">
          {title} ({urls.length})
        </p>
      ) : null}
      {urls.length === 0 ? (
        <p className="text-xs text-slate-400">لا صور</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {urls.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              onClick={() => onOpenAt(i)}
              className="block h-20 w-28 overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:ring-2 hover:ring-primary/40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** معرض كامل الشاشة مع تنقّل بالأسهم واللوحة */
export function ValuationPhotoLightbox({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onIndexChange: (i: number) => void;
}) {
  const current = items[index];
  const total = items.length;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onIndexChange((index + 1) % total);
      if (e.key === 'ArrowRight') onIndexChange((index - 1 + total) % total);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, total, onClose, onIndexChange]);

  if (!current || total === 0) return null;

  const goPrev = () => onIndexChange((index - 1 + total) % total);
  const goNext = () => onIndexChange((index + 1) % total);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute start-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
        aria-label="إغلاق"
      >
        <X className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          goPrev();
        }}
        className="absolute start-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:start-6"
        aria-label="السابق"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          goNext();
        }}
        className="absolute end-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:end-6"
        aria-label="التالي"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.label}
          className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
        />
        <p className="mt-3 text-sm font-semibold text-white">
          {current.label} · {index + 1} / {total}
        </p>
        <div className="mt-2 flex max-w-full gap-1.5 overflow-x-auto pb-1">
          {items.map((item, i) => (
            <button
              key={`${item.url}-${i}`}
              type="button"
              onClick={() => onIndexChange(i)}
              className={`h-12 w-16 shrink-0 overflow-hidden rounded-md border-2 ${
                i === index ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function usePhotoLightbox() {
  const [state, setState] = useState<{ items: GalleryItem[]; index: number } | null>(null);

  return {
    open: (items: GalleryItem[], index: number) => {
      setState({ items, index: Math.max(0, Math.min(index, items.length - 1)) });
    },
    close: () => setState(null),
    state,
    setIndex: (i: number) => setState((s) => (s ? { ...s, index: i } : s)),
  };
}
