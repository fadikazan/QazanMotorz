'use client';

import { CarImage } from '@/components/car-image';

import { resolveColorHex } from '@/lib/car-colors';
import { CarSideSilhouette } from '@/components/car-color-silhouette';

export type ColorViewMode = 'exterior' | 'interior';

function Swatch({ hex, label }: { hex: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className="h-9 w-9 rounded-full shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_2px_8px_rgba(0,0,0,0.35)] ring-2 ring-white/15"
        style={{
          background: `linear-gradient(145deg, ${hex}ee, ${hex} 45%, ${hex}99)`,
        }}
        title={label}
      />
      <span className="max-w-[64px] truncate text-[9px] font-semibold uppercase tracking-wide text-white/45">
        {label}
      </span>
    </div>
  );
}

export function AvailableColors({
  colors,
  isEn,
  selected,
  viewMode,
  onSelect,
  onViewMode,
  interiorsWithPhotos,
  interiorByExterior,
  exteriorPreviews,
  interiorPreviews,
  fallbackPreview,
}: {
  colors: string[];
  isEn: boolean;
  selected?: string | null;
  viewMode?: ColorViewMode;
  onSelect?: (color: string) => void;
  onViewMode?: (mode: ColorViewMode) => void;
  interiorsWithPhotos?: string[];
  interiorByExterior?: Record<string, string>;
  /** أول صورة هيكل لكل لون */
  exteriorPreviews?: Record<string, string>;
  /** أول صورة مقصورة لكل لون */
  interiorPreviews?: Record<string, string>;
  fallbackPreview?: string;
}) {
  // لون واحد: المعرض أعلى الصفحة يكفي، فلا داعي لقسم اختيار مكرر
  if (colors.length < 2) return null;

  const withInt = new Set(interiorsWithPhotos ?? []);

  return (
    <section className="mt-6">
      <div className="mb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent/80">
          {isEn ? 'Design studio' : 'استوديو التصميم'}
        </p>
        <h3 className="mt-1 text-base font-bold tracking-wide text-foreground">
          {isEn ? 'Paint collections' : 'مجموعات الطلاء'}
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-foreground/50">
          {isEn
            ? 'Each exterior paint pairs with its cabin. Choose body or interior photos.'
            : 'كل لون هيكل مرتبط بمقصورته. اختر صور الهيكل أو المقصورة.'}
        </p>
      </div>

      <div className="space-y-3">
        {colors.map((name, index) => {
          const exteriorHex = resolveColorHex(name);
          const interiorName = interiorByExterior?.[name] || '';
          const interiorHex = resolveColorHex(interiorName || 'أسود');
          const active = selected === name;
          const hasInt = withInt.has(name);
          const num = String(index + 1).padStart(2, '0');
          const preview =
            (viewMode === 'interior' && active
              ? interiorPreviews?.[name]
              : undefined) ||
            exteriorPreviews?.[name] ||
            interiorPreviews?.[name] ||
            fallbackPreview ||
            '';
          const slug = `studio-${name.replace(/\s+/g, '-')}`;

          return (
            <article
              key={name}
              className={`overflow-hidden rounded-2xl border transition duration-300 ${
                active
                  ? 'border-accent/70 bg-[#141a22] shadow-[0_16px_48px_rgba(56,189,248,0.16)] ring-1 ring-accent/30'
                  : 'border-white/10 bg-[#10151c] hover:border-white/20'
              }`}
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelect?.(name);
                  onViewMode?.('exterior');
                }}
                className="grid w-full grid-cols-1 text-start md:grid-cols-[1.15fr_0.85fr]"
              >
                {/* صورة السيارة الحقيقية */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(ellipse_at_40%_30%,#3a4454_0%,#1b222c_55%,#0e1218_100%)] md:aspect-auto md:min-h-[168px]">
                  {preview ? (
                    <CarImage width={400} height={300} sizes="(max-width:768px) 100vw, 400px"
                      src={preview}
                      alt={name}
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full min-h-[168px] items-end justify-center px-4 pb-3 pt-6">
                      <CarSideSilhouette
                        hex={exteriorHex}
                        idPrefix={slug}
                        className="h-[110px] w-full max-w-[320px]"
                      />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                  <span className="absolute start-3 top-3 font-mono text-[11px] font-bold tracking-[0.2em] text-white/70">
                    {num}
                  </span>
                  {active && (
                    <span className="absolute end-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-white">
                      {isEn ? 'Selected' : 'مختار'}
                    </span>
                  )}
                </div>

                {/* تفاصيل المجموعة */}
                <div className="flex flex-col justify-between gap-3 p-4 md:p-5">
                  <div>
                    <h4 className="text-lg font-bold tracking-wide text-white">{name}</h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                      {interiorName
                        ? isEn
                          ? `Paired cabin: ${interiorName}`
                          : `المقصورة المقترنة: ${interiorName}`
                        : isEn
                          ? 'Cabin color not set yet'
                          : 'لم يُحدَّد لون المقصورة بعد'}
                    </p>
                  </div>

                  <div className="flex items-end gap-4">
                    <Swatch
                      hex={exteriorHex}
                      label={isEn ? 'Body' : 'هيكل'}
                    />
                    <Swatch
                      hex={interiorHex}
                      label={isEn ? 'Cabin' : 'داخلي'}
                    />
                    {interiorPreviews?.[name] && (
                      <div className="ms-auto hidden overflow-hidden rounded-full ring-2 ring-white/15 sm:block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={interiorPreviews[name]}
                          alt=""
                          className="h-12 w-12 object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>

              {active && (
                <div className="grid grid-cols-2 gap-2 border-t border-white/10 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onViewMode?.('exterior')}
                    className={`rounded-xl px-3 py-2.5 text-[12px] font-bold transition ${
                      viewMode === 'exterior'
                        ? 'bg-accent text-white shadow'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {isEn ? 'Body photos' : 'صور الهيكل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewMode?.('interior')}
                    className={`rounded-xl px-3 py-2.5 text-[12px] font-bold transition ${
                      viewMode === 'interior'
                        ? 'bg-accent text-white shadow'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    } ${!hasInt ? 'opacity-40' : ''}`}
                  >
                    {isEn ? 'Cabin photos' : 'صور المقصورة'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
