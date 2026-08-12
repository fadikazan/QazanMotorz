'use client';

import { isLightColorHex } from '@/lib/car-colors';

function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (n & 255) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/**
 * بطاقة طلاء بأسلوب مُكوّن السيارات (مثل معرض الألوان الفخم):
 * سيارة جانبية بقصّة نظيفة + طلاء معدني ولمعان واستوديو.
 */
export function CarSideSilhouette({
  hex,
  className = '',
  idPrefix = 'car',
}: {
  hex: string;
  className?: string;
  idPrefix?: string;
}) {
  const light = isLightColorHex(hex);
  const mid = hex;
  const dark = shade(hex, light ? -36 : -22);
  const deep = shade(hex, light ? -55 : -40);
  const bright = shade(hex, light ? 22 : 40);
  const hot = shade(hex, light ? 40 : 55);

  const body = `${idPrefix}-body`;
  const side = `${idPrefix}-side`;
  const gloss = `${idPrefix}-gloss`;
  const glass = `${idPrefix}-glass`;
  const rim = `${idPrefix}-rim`;

  return (
    <svg
      viewBox="0 0 240 100"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={body} x1="8%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor={hot} />
          <stop offset="28%" stopColor={bright} />
          <stop offset="52%" stopColor={mid} />
          <stop offset="78%" stopColor={dark} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <linearGradient id={side} x1="0%" y1="40%" x2="100%" y2="70%">
          <stop offset="0%" stopColor={bright} stopOpacity="0.55" />
          <stop offset="40%" stopColor={mid} stopOpacity="0.15" />
          <stop offset="100%" stopColor={deep} stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={gloss} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff" stopOpacity={light ? 0.55 : 0.38} />
          <stop offset="38%" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={glass} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={light ? '#64748b' : '#0f172a'} stopOpacity="0.55" />
          <stop offset="100%" stopColor={light ? '#334155' : '#020617'} stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={rim} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="45%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#334155" />
        </radialGradient>
        <filter id={`${idPrefix}-ds`} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* ظل أرضي استوديو */}
      <ellipse cx="120" cy="90" rx="88" ry="6.5" fill="rgba(0,0,0,0.22)" />

      <g filter={`url(#${idPrefix}-ds)`}>
        {/* هيكل رئيسي — SUV فخم جانبي */}
        <path
          d="M18 62
             C20 58 24 54 30 52
             L42 50
             L52 34
             C56 28 64 24 74 22
             L128 20
             C142 20 152 24 160 30
             L178 48
             L198 50
             C210 51 218 55 222 62
             L222 68
             L18 68
             Z"
          fill={`url(#${body})`}
        />
        {/* انعكاس جانبي معدني */}
        <path
          d="M34 54 L48 52 L56 36 L74 24 L126 22 L156 30 L174 48 L196 51 L210 58 L210 66 L34 66 Z"
          fill={`url(#${side})`}
        />
        {/* لمعان السقف/الغطاء */}
        <path
          d="M54 36 L74 24 L126 22 L154 29 L144 40 L64 42 Z"
          fill={`url(#${gloss})`}
        />
        {/* زجاج */}
        <path
          d="M58 38 L76 26 L124 24 L148 32 L140 44 L66 46 Z"
          fill={`url(#${glass})`}
        />
        <path
          d="M78 27 L100 25 L100 44 L80 45 Z"
          fill="rgba(255,255,255,0.08)"
        />
        {/* خط الخصر */}
        <path
          d="M40 54 H200"
          stroke={light ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.18)'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* مقابض */}
        <rect x="92" y="48" width="7" height="2.2" rx="1" fill={light ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'} />
        <rect x="118" y="48" width="7" height="2.2" rx="1" fill={light ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'} />
        {/* مصباح أمامي */}
        <path
          d="M198 52 L214 54 L214 60 L200 58 Z"
          fill="#fef3c7"
          opacity="0.95"
        />
        <path
          d="M198 52 L214 54 L214 60 L200 58 Z"
          fill="#fbbf24"
          opacity="0.35"
        />
        {/* مصباح خلفي */}
        <path
          d="M22 54 L30 53 L30 60 L22 59 Z"
          fill="#ef4444"
          opacity="0.85"
        />

        {/* عجلات */}
        <g>
          <circle cx="58" cy="68" r="14" fill="#0a0f1a" />
          <circle cx="58" cy="68" r="9" fill={`url(#${rim})`} />
          <circle cx="58" cy="68" r="3.2" fill="#1e293b" />
          <circle cx="176" cy="68" r="14" fill="#0a0f1a" />
          <circle cx="176" cy="68" r="9" fill={`url(#${rim})`} />
          <circle cx="176" cy="68" r="3.2" fill="#1e293b" />
        </g>
      </g>
    </svg>
  );
}

export function CabinTopSilhouette({
  hex,
  className = '',
  idPrefix = 'cabin',
}: {
  hex: string;
  className?: string;
  idPrefix?: string;
}) {
  const light = isLightColorHex(hex);
  const gid = `${idPrefix}-c`;
  const dark = shade(hex, light ? -22 : -14);
  const bright = shade(hex, light ? 14 : 28);
  const seat = light ? 'rgba(30,41,59,0.42)' : 'rgba(8,12,22,0.65)';
  const dash = light ? 'rgba(15,23,42,0.52)' : 'rgba(0,0,0,0.65)';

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
