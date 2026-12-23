'use client';

import { useState } from 'react';
import { CarFront } from 'lucide-react';
import { CarImage } from './car-image';

/** Retry the original public photo when the image optimizer times out. */
export function ShowroomImage({src, alt, sizes, className = 'object-cover'}: {
  src: string; alt: string; sizes: string; className?: string;
}) {
  const [failure, setFailure] = useState<{src:string; original:boolean} | null>(null);
  const retry = failure?.src === src;
  if (retry && failure.original) {
    return <span className="absolute inset-0 grid place-items-center bg-slate-800 text-slate-300" aria-label={alt} role="img"><CarFront size={28}/></span>;
  }
  return <CarImage key={src + Number(retry)} fill unoptimized={retry ? true : undefined} src={src} alt={alt} sizes={sizes}
    className={className} onError={()=>setFailure({src,original:retry})} />;
}
