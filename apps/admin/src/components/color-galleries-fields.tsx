'use client';

import { useState } from 'react';
import { uploadCarImages } from '@/lib/api';
import {
  DEFAULT_GALLERY_KEY,
  INTERIOR_GALLERY_KEY,
  interiorGalleryKey,
} from '@/lib/color-galleries';
import { CAR_COLOR_OPTIONS, resolveColorHex } from '@/lib/car-colors';
import { ColorCardsPicker } from '@/components/color-cards-picker';
import {
  CabinTopSilhouette,
  CarSideSilhouette,
} from '@/components/car-color-silhouette';

type Props = {
  availableColors: string[];
  urlsByColor: Record<string, string[]>;
  coverUrl: string;
  colorInterior?: string;
  interiorByExterior?: Record<string, string>;
  onChange: (patch: {
    availableColors?: string[];
    urlsByColor?: Record<string, string[]>;
    coverUrl?: string;
    colorExterior?: string;
    colorInterior?: string;
    interiorByExterior?: Record<string, string>;
  }) => void;
};

export function ColorGalleriesFields({
  availableColors,
  urlsByColor,
  coverUrl,
  colorInterior = '',
  interiorByExterior = {},
  onChange,
}: Props) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [progress, setProgress] = useState('');

  function setUrls(nextMap: Record<string, string[]>, nextCover?: string) {
    const flat = Object.entries(nextMap)
      .filter(([k]) => !k.startsWith('__interior'))
      .flatMap(([, u]) => u);
    onChange({
      urlsByColor: nextMap,
      coverUrl:
        nextCover ??
        (coverUrl && flat.includes(coverUrl) ? coverUrl : flat[0] || coverUrl || ''),
    });
  }

  async function uploadForKey(key: string, files: FileList | null, label: string) {
    if (!files?.length) return;
    setBusyKey(key);
    setProgress(`رفع ${label}…`);
    try {
      const res = await uploadCarImages(Array.from(files), (done, total, phase) => {
        setProgress(
          phase === 'compress' ? `ضغط ${done}/${total}…` : `رفع ${done}/${total}…`,
        );
      });
      const urls = res.files.map((f) => f.url);
      const nextMap = {
        ...urlsByColor,
        [key]: [...(urlsByColor[key] ?? []), ...urls],
      };
      const isInterior = key.startsWith('__interior');
      setUrls(nextMap, coverUrl || (!isInterior ? urls[0] : undefined));
      setProgress(`تم رفع ${urls.length} صورة`);
    } catch {
      setProgress('فشل الرفع');
    } finally {
      setBusyKey(null);
      setTimeout(() => setProgress(''), 2500);
    }
  }

  function removeUrl(key: string, url: string) {
    const next = (urlsByColor[key] ?? []).filter((u) => u !== url);
    setUrls({ ...urlsByColor, [key]: next });
  }

  function onColorsChange(next: string[]) {
    const map = { ...interiorByExterior };
    for (const c of Object.keys(map)) {
      if (!next.includes(c)) delete map[c];
    }
    onChange({
      availableColors: next,
      colorExterior: next[0] || '',
      colorInterior: (next[0] && map[next[0]]) || colorInterior || '',
      interiorByExterior: map,
    });
  }

  function setInteriorFor(exterior: string, interior: string) {
    const map = { ...interiorByExterior, [exterior]: interior };
    onChange({
      interiorByExterior: map,
      colorInterior: availableColors[0] === exterior ? interior : colorInterior,
    });
  }

  return (
    <div className="sm:col-span-2 space-y-5 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <div>
        <h3 className="text-sm font-bold text-slate-800">الألوان والصور</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          لكل لون خارجي: صور الهيكل + لون داخلي خاص + صور مقصورته.
        </p>
        {progress && <p className="mt-1 text-xs font-medium text-primary">{progress}</p>}
      </div>

      <ColorCardsPicker value={availableColors} onChange={onColorsChange} />

      {availableColors.length === 0 && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          اختر لوناً خارجياً واحداً على الأقل من البطاقات أعلاه.
        </p>
      )}

      {availableColors.map((color) => {
        const exteriorUrls = urlsByColor[color] ?? [];
        const intKey = interiorGalleryKey(color);
        const interiorUrls = urlsByColor[intKey] ?? [];
        const interiorName = interiorByExterior[color] || '';
        const exteriorHex = resolveColorHex(color);
        const interiorHex = resolveColorHex(interiorName || 'أسود');
        const slug = color.replace(/\s+/g, '-');

        return (
          <div
            key={color}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-3">
              <CarSideSilhouette
                hex={exteriorHex}
                idPrefix={`ext-${slug}`}
                className="h-12 w-28"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">لون الهيكل: {color}</p>
                <p className="text-[11px] text-slate-500">
                  ارفع صور الخارج لهذا اللون، وحدّد لون المقصورة المرتبط به
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5">
                <CabinTopSilhouette
                  hex={interiorHex}
                  idPrefix={`int-badge-${slug}`}
                  className="h-12 w-8"
                />
                <div>
                  <p className="text-[10px] font-medium text-slate-500">الداخلي</p>
                  <p className="text-xs font-bold text-slate-800">
                    {interiorName || '— اختر —'}
                  </p>
                </div>
              </div>
            </div>

            {/* رفع صور الهيكل */}
            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-700">صور الهيكل الخارجي</p>
              <label className="mb-2 block">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={Boolean(busyKey)}
                  className="w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 p-2 text-sm"
                  onChange={(e) => {
                    void uploadForKey(color, e.target.files, `صور هيكل ${color}`);
                    e.target.value = '';
                  }}
                />
              </label>
              {busyKey === color && <p className="mb-2 text-xs text-primary">جاري الرفع…</p>}
              {exteriorUrls.length > 0 && (
                <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
                  {exteriorUrls.map((url) => (
                    <Thumb
                      key={url}
                      url={url}
                      isCover={url === coverUrl}
                      onCover={() => onChange({ coverUrl: url })}
                      onRemove={() => removeUrl(color, url)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* لون داخلي + صوره */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <div className="mb-2 flex flex-wrap items-end gap-3">
                <label className="min-w-[180px] flex-1 text-xs font-bold text-slate-700">
                  لون المقصورة لهذا الهيكل
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm"
                    value={interiorName}
                    onChange={(e) => setInteriorFor(color, e.target.value)}
                  >
                    <option value="">— اختر اللون الداخلي —</option>
                    {CAR_COLOR_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.nameAr}>
                        {opt.nameAr}
                      </option>
                    ))}
                  </select>
                </label>
                <CabinTopSilhouette
                  hex={interiorHex}
                  idPrefix={`int-preview-${slug}`}
                  className="h-16 w-11"
                />
              </div>
              <p className="mb-1.5 text-xs font-bold text-slate-700">صور المقصورة (لهذا اللون)</p>
              <label className="mb-2 block">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={Boolean(busyKey)}
                  className="w-full rounded-lg border border-dashed border-slate-300 bg-white p-2 text-sm"
                  onChange={(e) => {
                    void uploadForKey(intKey, e.target.files, `مقصورة ${color}`);
                    e.target.value = '';
                  }}
                />
              </label>
              {busyKey === intKey && (
                <p className="mb-2 text-xs text-primary">جاري رفع صور المقصورة…</p>
              )}
              {interiorUrls.length > 0 ? (
                <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
                  {interiorUrls.map((url) => (
                    <Thumb
                      key={url}
                      url={url}
                      isCover={false}
                      onRemove={() => removeUrl(intKey, url)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">لا صور مقصورة لهذا اللون بعد.</p>
              )}
            </div>
          </div>
        );
      })}

      {(urlsByColor[DEFAULT_GALLERY_KEY]?.length ?? 0) > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
          <p className="mb-2 text-xs font-bold text-amber-900">
            صور عامة بدون لون ({urlsByColor[DEFAULT_GALLERY_KEY]!.length})
          </p>
          <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {urlsByColor[DEFAULT_GALLERY_KEY]!.map((url) => (
              <Thumb
                key={url}
                url={url}
                isCover={url === coverUrl}
                onCover={() => onChange({ coverUrl: url })}
                onRemove={() => removeUrl(DEFAULT_GALLERY_KEY, url)}
              />
            ))}
          </div>
        </div>
      )}

      {(urlsByColor[INTERIOR_GALLERY_KEY]?.length ?? 0) > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
          <p className="mb-2 text-xs font-bold text-amber-900">
            صور داخلية قديمة غير مربوطة بلون ({urlsByColor[INTERIOR_GALLERY_KEY]!.length})
          </p>
          <p className="mb-2 text-[11px] text-amber-800">
            انقلها يدوياً: احذفها من هنا وأعد رفعها تحت اللون الخارجي المناسب.
          </p>
          <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {urlsByColor[INTERIOR_GALLERY_KEY]!.map((url) => (
              <Thumb
                key={url}
                url={url}
                isCover={false}
                onRemove={() => removeUrl(INTERIOR_GALLERY_KEY, url)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Thumb({
  url,
  isCover,
  onCover,
  onRemove,
}: {
  url: string;
  isCover: boolean;
  onCover?: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg ring-2 ${
        isCover ? 'ring-primary' : 'ring-transparent'
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" className="aspect-video w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-black/50 p-1">
        {onCover && (
          <button
            type="button"
            className="flex-1 rounded bg-white/90 px-1 py-0.5 text-[10px] font-bold text-slate-800"
            onClick={onCover}
          >
            رئيسية
          </button>
        )}
        <button
          type="button"
          className="rounded bg-red-500/90 px-1.5 py-0.5 text-[10px] font-bold text-white"
          onClick={onRemove}
        >
          حذف
        </button>
      </div>
    </div>
  );
}
