import { isUsableImageUrl } from '@/lib/api';

/** مفتاح المعرض العام (بدون لون محدد) */
export const DEFAULT_GALLERY_KEY = '__default__';

/** معرض داخلي قديم موحّد (للتوافق) */
export const INTERIOR_GALLERY_KEY = '__interior__';

const INTERIOR_PREFIX = '__interior__:';

/** مفتاح صور المقصورة المرتبطة بلون هيكل معيّن */
export function interiorGalleryKey(exteriorColor: string): string {
  return `${INTERIOR_PREFIX}${exteriorColor.trim()}`;
}

export function isInteriorGalleryKey(key: string): boolean {
  return key === INTERIOR_GALLERY_KEY || key.startsWith(INTERIOR_PREFIX);
}

export function exteriorFromInteriorKey(key: string): string | null {
  if (key === INTERIOR_GALLERY_KEY) return null;
  if (key.startsWith(INTERIOR_PREFIX)) return key.slice(INTERIOR_PREFIX.length) || null;
  return null;
}

export function isSpecialGalleryKey(key: string): boolean {
  return key === DEFAULT_GALLERY_KEY || isInteriorGalleryKey(key);
}

export function groupImagesByColor(
  images: Array<{ url: string; colorName?: string | null; isCover?: boolean }>,
): { urlsByColor: Record<string, string[]>; coverUrl: string } {
  const urlsByColor: Record<string, string[]> = {
    [DEFAULT_GALLERY_KEY]: [],
    [INTERIOR_GALLERY_KEY]: [],
  };
  let coverUrl = '';
  for (const img of images) {
    if (!isUsableImageUrl(img.url)) continue;
    const key = img.colorName?.trim() || DEFAULT_GALLERY_KEY;
    if (!urlsByColor[key]) urlsByColor[key] = [];
    urlsByColor[key].push(img.url);
    if (img.isCover) coverUrl = img.url;
  }
  if (!coverUrl) {
    coverUrl =
      Object.entries(urlsByColor)
        .filter(([k]) => !isInteriorGalleryKey(k))
        .flatMap(([, urls]) => urls)[0] || '';
  }
  return { urlsByColor, coverUrl };
}

/** ألوان الهيكل التي لها صور */
export function colorsFromGalleries(urlsByColor: Record<string, string[]>): string[] {
  return Object.entries(urlsByColor)
    .filter(([key, urls]) => !isSpecialGalleryKey(key) && (urls?.length ?? 0) > 0)
    .map(([key]) => key);
}

export function flattenColorGalleries(
  urlsByColor: Record<string, string[]>,
  coverUrl: string,
  availableColors?: string[],
): Array<{ url: string; isCover: boolean; sortOrder: number; colorName: string | null }> {
  const out: Array<{
    url: string;
    isCover: boolean;
    sortOrder: number;
    colorName: string | null;
  }> = [];
  let i = 0;

  const push = (url: string, colorName: string | null) => {
    out.push({
      url,
      isCover: Boolean(coverUrl) && url === coverUrl,
      sortOrder: i++,
      colorName,
    });
  };

  const colors =
    availableColors?.filter((c) => c && !isSpecialGalleryKey(c)) ??
    colorsFromGalleries(urlsByColor);

  for (const url of urlsByColor[DEFAULT_GALLERY_KEY] ?? []) push(url, null);

  for (const color of colors) {
    for (const url of urlsByColor[color] ?? []) push(url, color);
    const intKey = interiorGalleryKey(color);
    for (const url of urlsByColor[intKey] ?? []) push(url, intKey);
  }

  // داخلي قديم موحّد
  for (const url of urlsByColor[INTERIOR_GALLERY_KEY] ?? []) {
    push(url, INTERIOR_GALLERY_KEY);
  }

  // مفاتيح أخرى
  for (const [key, urls] of Object.entries(urlsByColor)) {
    if (isSpecialGalleryKey(key) || colors.includes(key)) continue;
    if (exteriorFromInteriorKey(key) && colors.some((c) => interiorGalleryKey(c) === key)) {
      continue;
    }
    for (const url of urls) push(url, isInteriorGalleryKey(key) ? key : key);
  }

  if (out.length && !out.some((x) => x.isCover)) out[0]!.isCover = true;
  return out;
}

export function parseInteriorByExterior(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim()) out[k] = v.trim();
  }
  return out;
}
