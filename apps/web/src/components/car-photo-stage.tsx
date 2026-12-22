'use client';

import { useState } from 'react';
import { CarImage } from '@/components/car-image';

type Props = {
  photos: string[];
  index: number;
  alt: string;
  sizes: string;
  className?: string;
  contain?: boolean;
};

/**
 * يعرض الصورة الحالية ويجهّز السابقة والتالية مسبقاً.
 * تبقى الصورة الظاهرة مكانها حتى تجهز الجديدة، فلا يظهر فراغ عند التنقل.
 */
export function CarPhotoStage({ photos, index, alt, sizes, className = '', contain }: Props) {
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set());
  const [lastShown, setLastShown] = useState(photos[index] ?? '');

  const current = photos[index] ?? '';
  const currentReady = ready.has(current);
  const shown = currentReady || !photos.includes(lastShown) ? current : lastShown;
  if (currentReady && lastShown !== current) setLastShown(current);

  // الجاران يُحمَّلان بعد الصورة الحالية حتى لا ينافساها على الاتصال
  const count = photos.length;
  const neighbours = currentReady ? [photos[(index + 1) % count]!, photos[(index - 1 + count) % count]!] : [];
  const mounted = [...new Set([shown, current, ...neighbours])].filter(Boolean);

  const markReady = (src: string) =>
    setReady((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));

  return (
    <>
      {mounted.map((src) => (
        <span
          key={src}
          className={`absolute inset-0 ${src === shown ? '' : 'invisible'}`}
          aria-hidden={src === shown ? undefined : true}
        >
          <CarImage
            src={src}
            alt={src === shown ? alt : ''}
            fill
            priority={src === photos[0]}
            loading={src === photos[0] ? undefined : 'eager'}
            fetchPriority={src === current ? 'high' : 'low'}
            sizes={sizes}
            contain={contain}
            className={className}
            draggable={false}
            onLoad={() => markReady(src)}
            onError={() => markReady(src)}
          />
        </span>
      ))}
      {shown !== current && (
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] -ml-5 -mt-5 h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-white"
          aria-hidden="true"
        />
      )}
    </>
  );
}
