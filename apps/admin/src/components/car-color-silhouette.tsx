'use client';

import { isLightHex } from '@/lib/car-colors';

function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (n & 255) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** سيارة جانبية فخمة بظل معدني */
export function CarSideSilhouette({
  hex,
  className = '',
  idPrefix = 'car',
}: {
  hex: string;
  className?: string;
  idPrefix?: string;
}) {
  const light = isLightHex(hex);
  const gid = `${idPrefix}-body`;
  const glossId = `${idPrefix}-gloss`;
  const dark = shade(hex, light ? -28 : -18);
  const bright = shade(hex, light ? 18 : 32);

  return (
    <svg
      viewBox="0 0 180 72"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bright} />
          <stop offset="45%" stopColor={hex} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id={`${idPrefix}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.25" />
        </filter>
      </defs>
      <ellipse cx="90" cy="64" rx="70" ry="5" fill="rgba(15,23,42,0.16)" />
      <g filter={`url(#${idPrefix}-soft)`}>
        <path
          d="M16 44 H32 L46 24 C51 17 60 13 72 12 H108 C122 12 132 17 138 24 L156 44 H168 V50 H16 Z"
          fill={`url(#${gid})`}
        />
        <path
          d="M50 26 L68 15 H106 L130 26 L118 42 H60 Z"
          fill={light ? 'rgba(15,23,42,0.22)' : 'rgba(8,15,30,0.55)'}
        />
        <path
          d="M50 26 L68 15 H106 L130 26 L118 30 H58 Z"
          fill={`url(#${glossId})`}
        />
        <path
          d="M34 44 H162"
          stroke={light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.14)'}
          strokeWidth="1.2"
        />
        <circle cx="48" cy="50" r="10" fill="#0b1220" />
        <circle cx="48" cy="50" r="5.5" fill="#94a3b8" />
        <circle cx="48" cy="50" r="2.2" fill="#e2e8f0" />
        <circle cx="142" cy="50" r="10" fill="#0b1220" />
        <circle cx="142" cy="50" r="5.5" fill="#94a3b8" />
        <circle cx="142" cy="50" r="2.2" fill="#e2e8f0" />
        <rect
          x="158"
          y="38"
          width="5"
          height="4"
          rx="1"
          fill={light ? '#fbbf24' : '#f59e0b'}
          opacity="0.9"
        />
      </g>
    </svg>
  );
}

/** مقصورة من الأعلى — فخمة */
export function CabinTopSilhouette({
  hex,
  className = '',
  idPrefix = 'cabin',
}: {
  hex: string;
  className?: string;
  idPrefix?: string;
}) {
  const light = isLightHex(hex);
  const gid = `${idPrefix}-c`;
  const dark = shade(hex, light ? -22 : -14);
  const bright = shade(hex, light ? 14 : 28);
  const seat = light ? 'rgba(30,41,59,0.4)' : 'rgba(8,12,22,0.62)';
  const dash = light ? 'rgba(15,23,42,0.5)' : 'rgba(0,0,0,0.62)';

  return (
    <svg
      viewBox="0 0 76 118"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bright} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>
      <rect
        x="7"
        y="7"
        width="62"
        height="104"
        rx="15"
        fill={`url(#${gid})`}
        stroke={light ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.12)'}
        strokeWidth="1.2"
      />
      <rect x="15" y="13" width="46" height="15" rx="5" fill="rgba(56,189,248,0.28)" />
      <rect x="17" y="31" width="42" height="9" rx="2.5" fill={dash} />
      <rect x="15" y="46" width="18" height="24" rx="5" fill={seat} />
      <rect x="43" y="46" width="18" height="24" rx="5" fill={seat} />
      <rect x="34" y="48" width="8" height="40" rx="2.5" fill={dash} opacity="0.9" />
      <rect x="15" y="78" width="46" height="20" rx="5" fill={seat} />
      <rect x="19" y="102" width="38" height="5" rx="2" fill="rgba(56,189,248,0.22)" />
    </svg>
  );
}
