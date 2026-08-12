/** ضغط ورفع صور — مع تحمّل أخطاء HEIC/الملفات الكبيرة */

const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.7;
const BATCH_SIZE = 3;
const COMPRESS_CONCURRENCY = 3;

function isProbablyImage(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.name);
}

function isHeic(file: File): boolean {
  const t = file.type.toLowerCase();
  if (t.includes('heic') || t.includes('heif')) return true;
  return /\.(heic|heif)$/i.test(file.name);
}

export async function compressImageFile(file: File): Promise<File> {
  if (!isProbablyImage(file)) return file;
  if (file.type === 'image/gif') return file;
  if (isHeic(file)) {
    // معظم المتصفحات لا تضغط HEIC — نرفعه كما هو إن قبل السيرفر، وإلا تظهر رسالة واضحة
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, w, h);

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
      );
      if (!blob) return file;
      if (blob.size >= file.size * 0.98 && scale === 1) return file;

      const base = file.name.replace(/\.[^.]+$/, '') || 'photo';
      return new File([blob], `${base}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
    } finally {
      bitmap.close();
    }
  } catch {
    // فشل الضغط — ارفع الأصل
    return file;
  }
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  onItemDone?: (done: number, total: number) => void,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  let done = 0;

  async function run() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]!, i);
      done++;
      onItemDone?.(done, items.length);
    }
  }

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, () => run());
  await Promise.all(runners);
  return results;
}

export async function compressImageFiles(
  files: FileList | File[],
  onProgress?: (done: number, total: number, phase: 'compress' | 'upload') => void,
): Promise<File[]> {
  const list = Array.from(files);
  return mapPool(list, COMPRESS_CONCURRENCY, (f) => compressImageFile(f), (done, total) =>
    onProgress?.(done, total, 'compress'),
  );
}

type UploadResult = {
  files: Array<{ url: string; originalName: string; isCover: boolean; sortOrder: number }>;
};

async function uploadBatch(
  apiUrl: string,
  token: string | null,
  batch: File[],
): Promise<UploadResult['files']> {
  const form = new FormData();
  batch.forEach((f) => form.append('files', f));
  const res = await fetch(`${apiUrl}/cars/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('qazan_token');
      window.location.href = '/login';
    }
    throw new Error('انتهت الجلسة — سجّل الدخول مجدداً');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    if (res.status === 413 || /LIMIT_FILE_SIZE/i.test(text)) {
      throw new Error('حجم إحدى الصور كبير جداً. جرّب صوراً أصغر أو رفعاً مباشراً بعد الضغط.');
    }
    if (res.status === 403) {
      throw new Error('لا تملك صلاحية رفع الصور');
    }
    throw new Error(`فشل رفع الصور (${res.status})${text ? `: ${text.slice(0, 120)}` : ''}`);
  }
  const data = (await res.json()) as UploadResult;
  return data.files ?? [];
}

export type UploadOptions = {
  /** تخطّي الضغط ورفع الملفات كما هي */
  skipCompress?: boolean;
  onProgress?: (done: number, total: number, phase: 'compress' | 'upload') => void;
};

/**
 * ضغط (اختياري) ثم رفع على دفعات صغيرة مع رسائل خطأ واضحة.
 */
export async function uploadCarImagesFast(
  apiUrl: string,
  files: FileList | File[],
  onProgressOrOpts?: UploadOptions['onProgress'] | UploadOptions,
): Promise<UploadResult> {
  const opts: UploadOptions =
    typeof onProgressOrOpts === 'function'
      ? { onProgress: onProgressOrOpts }
      : onProgressOrOpts ?? {};

  const list = Array.from(files);
  if (!list.length) throw new Error('لم يتم اختيار أي ملف');

  const heicCount = list.filter(isHeic).length;
  if (heicCount === list.length) {
    throw new Error(
      'الصور بصيغة HEIC (آيفون). حوّلها إلى JPG من الصور ← تصدير، أو التقط/اختر JPG/PNG.',
    );
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('qazan_token') : null;
  if (!token) throw new Error('يجب تسجيل الدخول أولاً');

  const prepared = opts.skipCompress
    ? list
    : await compressImageFiles(list, opts.onProgress);

  const all: UploadResult['files'] = [];
  let uploaded = 0;
  const errors: string[] = [];

  for (let i = 0; i < prepared.length; i += BATCH_SIZE) {
    const batch = prepared.slice(i, i + BATCH_SIZE);
    try {
      const chunk = await uploadBatch(apiUrl, token, batch);
      all.push(
        ...chunk.map((f, idx) => ({
          ...f,
          isCover: all.length + idx === 0,
          sortOrder: all.length + idx,
        })),
      );
      uploaded += batch.length;
      opts.onProgress?.(uploaded, prepared.length, 'upload');
    } catch {
      // إن فشلت الدفعة، جرّب ملفاً بملفاً حتى لا تضيع كل المجموعة
      for (const file of batch) {
        try {
          const chunk = await uploadBatch(apiUrl, token, [file]);
          all.push(
            ...chunk.map((f, idx) => ({
              ...f,
              isCover: all.length + idx === 0,
              sortOrder: all.length + idx,
            })),
          );
          uploaded += 1;
          opts.onProgress?.(uploaded, prepared.length, 'upload');
        } catch (e2) {
          errors.push(`${file.name}: ${e2 instanceof Error ? e2.message : 'فشل'}`);
          uploaded += 1;
          opts.onProgress?.(uploaded, prepared.length, 'upload');
        }
      }
    }
  }

  if (!all.length) {
    throw new Error(
      errors[0] ||
        (heicCount
          ? 'تعذّر رفع الصور. تجنّب HEIC واستخدم JPG.'
          : 'تعذّر رفع الصور. تحقق أن الـ API يعمل على المنفذ 4000.'),
    );
  }

  if (errors.length) {
    console.warn('بعض الصور فشلت:', errors);
  }

  return { files: all };
}
