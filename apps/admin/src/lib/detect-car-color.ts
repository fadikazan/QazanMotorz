import { CAR_COLOR_OPTIONS, type CarColorOption } from '@/lib/car-colors';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      break;
    case g:
      h = ((b - r) / d + 2) / 6;
      break;
    default:
      h = ((r - g) / d + 4) / 6;
  }
  return [h, s, l];
}

function nearestPalette(r: number, g: number, b: number): CarColorOption {
  let best = CAR_COLOR_OPTIONS[0]!;
  let bestD = Infinity;
  const lum = (r * 299 + g * 587 + b * 114) / 1000;
  for (const c of CAR_COLOR_OPTIONS) {
    const [pr, pg, pb] = hexToRgb(c.hex);
    const plum = (pr * 299 + pg * 587 + pb * 114) / 1000;
    const d =
      (r - pr) * (r - pr) +
      (g - pg) * (g - pg) +
      (b - pb) * (b - pb) +
      (lum - plum) * (lum - plum) * 2.2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

/** بكسل طلاء هيكل — يستبعد السماء/العشب/الشاشات/أضواء الفرامل */
function paintWeight(r: number, g: number, b: number): number {
  const [h, s, l] = rgbToHsl(r, g, b);
  if (l < 0.08 || l > 0.94) return 0;
  const hue = h * 360;

  if (s > 0.16 && hue >= 185 && hue <= 250 && l > 0.38) return 0;
  if (s > 0.18 && hue >= 75 && hue <= 165 && l > 0.16 && l < 0.8) return 0;
  if (s > 0.3 && l > 0.28 && hue >= 155 && hue <= 265) return 0;

  const isSignal =
    s > 0.45 && l > 0.2 && l < 0.7 && ((hue >= 0 && hue <= 45) || hue >= 330);
  if (isSignal) return 0.05;
  if (s > 0.4 && l > 0.3 && l < 0.75 && hue >= 15 && hue <= 55) return 0.04;

  if (s < 0.22) return 1.35;
  if (s < 0.55) return 1;
  return 0.5;
}

type SceneHints = {
  skyTopRatio: number;
  groundBottomRatio: number;
  screenRatio: number;
  amberRatio: number;
  darkRatio: number;
  edgeRatio: number;
  meanL: number;
  /** سياق خارج واضح (سماء أو أرضية/أسفلت) — شرط إلزامي للون الهيكل */
  isOutdoorExterior: boolean;
  isInteriorOrDetail: boolean;
};

/**
 * لا نُرجع لون هيكل إلا لصور خارج فيها سياق مكان مفتوح.
 * صور المقصورة / المقاعد / الفتحات / التفاصيل القريبة → تُستبعد.
 */
function analyzeScene(data: Uint8ClampedArray, w: number, h: number): SceneHints {
  let total = 0;
  let dark = 0;
  let sumL = 0;
  let topTotal = 0;
  let skyTop = 0;
  let bottomTotal = 0;
  let groundBottom = 0;
  let screen = 0;
  let amber = 0;
  let edge = 0;
  let edgeSamples = 0;

  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      const a = data[i + 3]!;
      if (a < 200) continue;

      const [hh, s, l] = rgbToHsl(r, g, b);
      const hue = hh * 360;
      total++;
      sumL += l;
      if (l < 0.22) dark++;

      // سماء / خلفية خارجية فاتحة في الأعلى
      if (y < h * 0.24) {
        topTotal++;
        const isSky =
          (s > 0.08 && hue >= 180 && hue <= 255 && l > 0.3) ||
          (s < 0.2 && l > 0.58);
        if (isSky) skyTop++;
      }

      // أسفلت / أرضية موقف في الأسفل
      if (y > h * 0.72) {
        bottomTotal++;
        const isGround =
          (s < 0.22 && l > 0.12 && l < 0.55) ||
          (s < 0.18 && l > 0.45 && l < 0.78);
        if (isGround) groundBottom++;
      }

      if (s > 0.3 && l > 0.3 && l < 0.9 && hue >= 150 && hue <= 270) screen++;
      if (s > 0.35 && l > 0.25 && l < 0.8 && hue >= 10 && hue <= 60) amber++;

      // كثافة حواف — التفاصيل القريبة (أزرار/فتحات) أعلى من صورة هيكل كاملة
      if (x + 2 < w && y + 2 < h) {
        const j = (y * w + (x + 2)) * 4;
        const k = ((y + 2) * w + x) * 4;
        const lum = (r * 299 + g * 587 + b * 114) / 1000;
        const lumX =
          (data[j]! * 299 + data[j + 1]! * 587 + data[j + 2]! * 114) / 1000;
        const lumY =
          (data[k]! * 299 + data[k + 1]! * 587 + data[k + 2]! * 114) / 1000;
        edgeSamples++;
        if (Math.abs(lum - lumX) > 28 || Math.abs(lum - lumY) > 28) edge++;
      }
    }
  }

  if (!total) {
    return {
      skyTopRatio: 0,
      groundBottomRatio: 0,
      screenRatio: 0,
      amberRatio: 0,
      darkRatio: 1,
      edgeRatio: 0,
      meanL: 0,
      isOutdoorExterior: false,
      isInteriorOrDetail: true,
    };
  }

  const skyTopRatio = topTotal ? skyTop / topTotal : 0;
  const groundBottomRatio = bottomTotal ? groundBottom / bottomTotal : 0;
  const screenRatio = screen / total;
  const amberRatio = amber / total;
  const darkRatio = dark / total;
  const edgeRatio = edgeSamples ? edge / edgeSamples : 0;
  const meanL = sumL / total;

  const hasOutdoorContext = skyTopRatio >= 0.12 || groundBottomRatio >= 0.28;

  const isInteriorOrDetail =
    !hasOutdoorContext ||
    screenRatio > 0.025 ||
    amberRatio > 0.02 ||
    (darkRatio > 0.45 && skyTopRatio < 0.1) ||
    // لقطة قريبة بتفاصيل كثيرة بدون سياق خارج
    (edgeRatio > 0.22 && skyTopRatio < 0.1 && groundBottomRatio < 0.22);

  const isOutdoorExterior = hasOutdoorContext && !isInteriorOrDetail;

  return {
    skyTopRatio,
    groundBottomRatio,
    screenRatio,
    amberRatio,
    darkRatio,
    edgeRatio,
    meanL,
    isOutdoorExterior,
    isInteriorOrDetail,
  };
}

async function loadImageElement(src: string | File): Promise<HTMLImageElement> {
  if (typeof src !== 'string') {
    const url = URL.createObjectURL(src);
    try {
      return await loadImageElement(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذّر قراءة الصورة'));
    img.src = src;
  });
}

/**
 * لون الهيكل الخارجي فقط.
 * بدون سياق خارج (سماء/أرضية) → null — حتى لو البلاستيك الداخلي رمادي/أخضر.
 */
export async function detectExteriorColorName(source: File | string): Promise<string | null> {
  try {
    const img = await loadImageElement(source);
    const maxW = 220;
    const scale = Math.min(1, maxW / Math.max(img.naturalWidth, 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    const scene = analyzeScene(data, w, h);
    if (!scene.isOutdoorExterior) return null;

    const votes = new Map<string, number>();
    let totalW = 0;

    const x0 = Math.floor(w * 0.1);
    const x1 = Math.ceil(w * 0.9);
    const y0 = Math.floor(h * 0.3);
    const y1 = Math.ceil(h * 0.75);

    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const dx = (x - w * 0.5) / (w * 0.44);
        const dy = (y - h * 0.52) / (h * 0.26);
        if (dx * dx + dy * dy > 1) continue;

        const i = (y * w + x) * 4;
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        if (data[i + 3]! < 200) continue;

        const weight = paintWeight(r, g, b);
        if (weight <= 0) continue;

        const opt = nearestPalette(r, g, b);
        votes.set(opt.nameAr, (votes.get(opt.nameAr) ?? 0) + weight);
        totalW += weight;
      }
    }

    if (totalW < 80) return null;

    let bestName: string | null = null;
    let bestCount = 0;
    for (const [name, count] of votes) {
      if (count > bestCount) {
        bestCount = count;
        bestName = name;
      }
    }

    if (!bestName || bestCount / totalW < 0.32) return null;

    // أخضر/بني من انعكاس عشب نادر في صورة خارج — يحتاج ثقة أعلى
    if (
      (bestName === 'أخضر' || bestName === 'بني' || bestName === 'ذهبي') &&
      bestCount / totalW < 0.45
    ) {
      return null;
    }

    return bestName;
  } catch {
    return null;
  }
}

export async function groupFilesByDetectedColor(
  files: File[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ byColor: Record<string, File[]>; unknown: File[] }> {
  const byColor: Record<string, File[]> = {};
  const unknown: File[] = [];
  let done = 0;
  for (const file of files) {
    const color = await detectExteriorColorName(file);
    if (color) {
      if (!byColor[color]) byColor[color] = [];
      byColor[color]!.push(file);
    } else {
      unknown.push(file);
    }
    done++;
    onProgress?.(done, files.length);
  }
  return { byColor, unknown };
}

export async function regroupUrlsByDetectedColor(
  urls: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ byColor: Record<string, string[]>; unknown: string[] }> {
  const byColor: Record<string, string[]> = {};
  const unknown: string[] = [];
  let done = 0;
  for (const url of urls) {
    const color = await detectExteriorColorName(url);
    if (color) {
      if (!byColor[color]) byColor[color] = [];
      byColor[color]!.push(url);
    } else {
      unknown.push(url);
    }
    done++;
    onProgress?.(done, urls.length);
  }
  return { byColor, unknown };
}
