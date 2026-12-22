import type { TempCarAd } from '@/lib/temp-car-ads';
import { getCarCatalogDetails, getCatalogImages } from '@/lib/temp-car-ads';
import type { InventoryCarView } from '@/components/inventory-car-detail';
import { SITE } from '@/lib/navigation';
import { showroomContact } from '@/lib/showroom';
import {
  convertAmount,
  formatDisplayMoney,
  type DisplayCurrency,
} from '@/lib/currency';
import { formatNumber } from '@/lib/utils';
import { isLightColorHex, resolveColorHex } from '@/lib/car-colors';
import { getFinancingPartners } from '@/lib/api';
import {
  FINANCE_YEARS_MAX,
  computeBankOffers,
  mapPartnerToFinanceBank,
} from '@/lib/finance-banks';

export type CarPdfSource = TempCarAd | InventoryCarView;

function isTempCarAd(car: CarPdfSource): car is TempCarAd {
  return 'makeEn' in car;
}

const A4_W = 794;
const A4_H = 1123;

const C = {
  accent: '#0a8fa3',
  ink: '#111111',
  muted: '#666666',
  line: '#dcdcdc',
  soft: '#f4f7f8',
  white: '#ffffff',
} as const;

function absUrl(path: string): string {
  if (!path) return path;
  if (path.startsWith('data:') || path.startsWith('blob:')) return path;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** تحميل صورة كـ data URL حتى تظهر في html2canvas بدون مشاكل CORS */
async function urlToDataUrl(src: string): Promise<string | null> {
  const url = absUrl(src);
  if (!url) return null;
  if (url.startsWith('data:')) return url;

  try {
    const res = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    if (!blob.size) throw new Error('empty');
    return await blobToDataUrl(blob);
  } catch {
    /* جرّب عبر Image + canvas */
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 12000);
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 1;
        canvas.height = img.naturalHeight || 1;
        const ctx = canvas.getContext('2d');
        if (!ctx || !img.naturalWidth) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

async function resolvePdfImages(urls: string[], limit = 12): Promise<string[]> {
  const unique = Array.from(new Set(urls.map((u) => u?.trim()).filter(Boolean))).slice(0, limit);
  const loaded = await Promise.all(unique.map((u) => urlToDataUrl(u)));
  return loaded.filter((u): u is string => Boolean(u));
}

function waitForImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }),
    ),
  ).then(() => undefined);
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type Row = { label: string; value: string };

export function getCarInspectionRows(car: TempCarAd, isEn: boolean): Row[] {
  return getCarCatalogDetails(car, isEn).identity;
}

const FUEL_PDF: Record<string, { ar: string; en: string }> = {
  electric: { ar: 'كهرباء', en: 'Electric' },
  hybrid: { ar: 'هايبرد', en: 'Hybrid' },
  petrol: { ar: 'بنزين', en: 'Petrol' },
  diesel: { ar: 'ديزل', en: 'Diesel' },
  plugin_hybrid: { ar: 'هايبرد قابل للشحن', en: 'Plug-in hybrid' },
};

const TRANS_PDF: Record<string, { ar: string; en: string }> = {
  auto: { ar: 'أوتوماتيك', en: 'Automatic' },
  manual: { ar: 'يدوي', en: 'Manual' },
  cvt: { ar: 'CVT', en: 'CVT' },
};

const BODY_PDF: Record<string, { ar: string; en: string }> = {
  sedan: { ar: 'سيدان', en: 'Sedan' },
  suv: { ar: 'SUV', en: 'SUV' },
  hatchback: { ar: 'هاتشباك', en: 'Hatchback' },
  coupe: { ar: 'كوبيه', en: 'Coupe' },
  pickup: { ar: 'بيك أب', en: 'Pickup' },
  van: { ar: 'فان', en: 'Van' },
  crossover: { ar: 'كروس أوفر', en: 'Crossover' },
  other: { ar: 'أخرى', en: 'Other' },
};

function pdfLabel(
  map: Record<string, { ar: string; en: string }>,
  key: string,
  isEn: boolean,
): string {
  const hit = map[key] ?? map[key?.toLowerCase?.() ?? ''];
  if (hit) return isEn ? hit.en : hit.ar;
  return key || '—';
}

function findSpec(
  specs: Array<{ label: string; value: string }> | undefined,
  needles: string[],
): string | undefined {
  if (!specs?.length) return undefined;
  const hit = specs.find((s) => {
    const l = s.label.toLowerCase();
    return needles.some((n) => l.includes(n.toLowerCase()));
  });
  return hit?.value;
}

type CatalogBundle = {
  makeEn: string;
  modelEn: string;
  trim: string;
  year: number;
  identity: Row[];
  batteryRows: Row[];
  features: string[];
  colors: string[];
  price: number;
  sold: boolean;
  currency: string;
  images: string[];
};

/** أقل قسط من حاسبة البنوك الظاهرة (نفس منطق صفحة السيارة) — 0 إن تعذّر */
async function lowestMonthlyFromCalculator(price: number): Promise<number> {
  if (!(price > 0)) return 0;
  try {
    const partners = await getFinancingPartners();
    const monthlies = (Array.isArray(partners) ? partners : [])
      .flatMap((p) => computeBankOffers(mapPartnerToFinanceBank(p), price, FINANCE_YEARS_MAX))
      .map((o) => o.monthly)
      .filter((m) => m > 0);
    return monthlies.length ? Math.min(...monthlies) : 0;
  } catch {
    return 0;
  }
}

function catalogFromTemp(car: TempCarAd, isEn: boolean): CatalogBundle {
  const details = getCarCatalogDetails(car, isEn);
  return {
    makeEn: car.makeEn,
    modelEn: car.modelEn,
    trim: car.trimEn,
    year: car.year,
    identity: details.identity,
    batteryRows: details.batteryRows,
    features: details.features,
    colors: details.colors,
    price: details.price,
    sold: Boolean(car.sold),
    currency: details.currency || 'JOD',
    images: getCatalogImages(car, 30),
  };
}

function catalogFromInventory(car: InventoryCarView, isEn: boolean): CatalogBundle {
  const fuel = pdfLabel(FUEL_PDF, car.fuelType, isEn);
  const transmission = pdfLabel(TRANS_PDF, car.transmission, isEn);
  const body = pdfLabel(BODY_PDF, car.bodyType, isEn);
  const statusLabel =
    car.status === 'sold'
      ? isEn
        ? 'Sold'
        : 'مباع'
      : car.status === 'reserved'
        ? isEn
          ? 'Reserved'
          : 'محجوزة'
        : isEn
          ? 'Available'
          : 'متاحة';

  const identity: Row[] = [
    { label: isEn ? 'Maker' : 'الشركة', value: car.make || '—' },
    {
      label: isEn ? 'Model' : 'الموديل',
      value: [car.model, car.trim].filter(Boolean).join(' ') || '—',
    },
    { label: isEn ? 'Year' : 'سنة الصنع', value: String(car.year) },
    { label: isEn ? 'Body' : 'الهيكل', value: body },
    { label: isEn ? 'Status' : 'الحالة', value: statusLabel },
    {
      label: isEn ? 'Kilometres' : 'العداد',
      value: `${formatNumber(car.mileage)} km`,
    },
    { label: isEn ? 'Transmission' : 'ناقل الحركة', value: transmission },
    { label: isEn ? 'Fuel' : 'الوقود', value: fuel },
  ];
  if (car.colorExterior) {
    identity.push({
      label: isEn ? 'Exterior color' : 'اللون الخارجي',
      value: car.colorExterior,
    });
  }
  if (car.colorInterior) {
    identity.push({
      label: isEn ? 'Interior color' : 'اللون الداخلي',
      value: car.colorInterior,
    });
  }
  if (car.internalCode) {
    identity.push({
      label: isEn ? 'Stock code' : 'رمز المخزون',
      value: car.internalCode,
    });
  }
  if (car.vin) {
    identity.push({ label: isEn ? 'VIN / Chassis' : 'رقم الهيكل', value: car.vin });
  }
  if (car.plateNumber) {
    identity.push({ label: isEn ? 'Plate' : 'اللوحة', value: car.plateNumber });
  }
  if (car.location?.name) {
    identity.push({
      label: isEn ? 'Branch' : 'الفرع',
      value: car.location.name,
    });
  }

  const specs = car.specTable;
  const batteryRows: Row[] = [
    {
      label: isEn ? 'Range / charge' : 'المدى لكل شحنة',
      value: findSpec(specs, ['range', 'مدى']) ?? '—',
    },
    {
      label: isEn ? 'Battery capacity' : 'سعة البطارية',
      value: findSpec(specs, ['battery', 'بطارية']) ?? '—',
    },
    {
      label: isEn ? 'Power' : 'القوة',
      value: findSpec(specs, ['power', 'قوة', 'hp', 'kw']) ?? car.engine ?? '—',
    },
    {
      label: isEn ? 'DC fast charge' : 'الشحن السريع',
      value: findSpec(specs, ['dc', 'charge', 'شحن']) ?? '—',
    },
    {
      label: isEn ? 'Drivetrain' : 'الدفع',
      value: findSpec(specs, ['drive', 'دفع', 'awd', 'rwd', 'fwd']) ?? '—',
    },
    {
      label: isEn ? 'Wheel size' : 'قياس الجنط',
      value: car.wheelSize ?? findSpec(specs, ['wheel', 'جنط']) ?? '—',
    },
    {
      label: isEn ? 'Warranty' : 'الضمان',
      value: car.warranty ?? '—',
    },
  ];

  const features = Array.from(
    new Set(
      [
        ...(car.highlights ?? []),
        fuel,
        transmission,
        body,
        car.engine,
        car.warranty
          ? isEn
            ? `Warranty: ${car.warranty}`
            : `ضمان: ${car.warranty}`
          : null,
      ].filter((x): x is string => Boolean(x)),
    ),
  ).slice(0, 20);

  // فقط الألوان المختارة في الإدارة — بدون خلط مع الافتراضي
  const colors = Array.from(
    new Set(
      (car.availableColors?.length
        ? car.availableColors
        : [car.colorExterior].filter(Boolean)
      ).filter((x): x is string => Boolean(x && String(x).trim())),
    ),
  );

  const images = Array.from(
    new Set([car.cover, ...(car.gallery || [])].filter((u): u is string => Boolean(u?.trim()))),
  );

  return {
    makeEn: car.make || 'Car',
    modelEn: car.model || car.title,
    trim: car.trim || '',
    year: car.year,
    identity,
    batteryRows,
    features,
    colors,
    price: car.cashPrice,
    sold: car.status === 'sold',
    currency: car.currency || 'JOD',
    images,
  };
}

function resolveCatalog(car: CarPdfSource, isEn: boolean): CatalogBundle {
  return isTempCarAd(car) ? catalogFromTemp(car, isEn) : catalogFromInventory(car, isEn);
}

function rowHtml(rows: Row[]): string {
  return rows
    .filter((row) => row.value.trim() && row.value.trim() !== '—')
    .map(
      (row, i) => `
      <tr>
        <td style="width:34%;padding:7px 10px;background:${i % 2 === 0 ? C.soft : C.white};
          border-bottom:1px solid ${C.line};color:${C.muted};font-weight:700;font-size:10.5px;vertical-align:middle;">
          ${esc(row.label)}
        </td>
        <td style="padding:7px 10px;background:${i % 2 === 0 ? C.soft : C.white};
          border-bottom:1px solid ${C.line};color:${C.ink};font-weight:700;font-size:10.5px;vertical-align:middle;word-break:break-word;" dir="auto">
          ${esc(row.value)}
        </td>
      </tr>`,
    )
    .join('');
}

function tableHtml(rows: Row[]): string {
  return `
    <table style="width:100%;border-collapse:collapse;table-layout:fixed;border:1px solid ${C.line};">
      <tbody>${rowHtml(rows)}</tbody>
    </table>`;
}

function photoCell(src: string, h: number): string {
  // data URLs لا تحتاج crossorigin — وتظهر بشكل موثوق في html2canvas
  return `
    <div style="height:${h}px;overflow:hidden;background:#eee;border:1px solid ${C.line};">
      <img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />
    </div>`;
}

function photosGridHtml(images: string[], cellH: number, emptyLabel: string): string {
  if (!images.length) {
    return `
      <div style="border:1px dashed ${C.line};background:${C.soft};padding:28px;text-align:center;
        color:${C.muted};font-size:12px;font-weight:700;">
        ${esc(emptyLabel)}
      </div>`;
  }
  return `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
      ${images.map((src) => photoCell(src, cellH)).join('')}
    </div>`;
}

/** ترويسة موحّدة: لوقو الشركة فقط (بدون QR أو رابط موقع) */
function pageHeader(logoSrc: string, markSrc: string): string {
  return `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid ${C.line};" dir="ltr">
      <img src="${markSrc}" alt="" width="28" height="34" style="object-fit:contain;display:block;" />
      <img src="${logoSrc}" alt="Qazan" width="120" height="36" style="object-fit:contain;display:block;" />
    </div>`;
}

function colorCardsHtml(colors: string[], isEn: boolean): string {
  if (!colors.length) return '';
  return `
    <div style="font-size:12px;font-weight:800;color:${C.accent};margin:0 0 10px;">
      ${isEn ? 'Available colors' : 'الألوان المتوفرة'}
      <span style="font-weight:600;color:${C.muted};font-size:10px;margin-inline-start:6px;">(${colors.length})</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      ${colors
        .map((name) => {
          const hex = resolveColorHex(name);
          const light = isLightColorHex(hex);
          const labelColor = light ? '#111111' : '#ffffff';
          return `
          <div style="width:108px;border:1px solid ${C.line};background:${C.white};border-radius:6px;overflow:hidden;">
            <div style="height:52px;background:${hex};position:relative;
              box-shadow:inset 0 0 0 1px rgba(0,0,0,${light ? '0.10' : '0.25'});">
              <div style="position:absolute;left:0;right:0;bottom:0;padding:5px 4px;
                background:linear-gradient(transparent, rgba(0,0,0,${light ? '0.12' : '0.45'}));
                color:${labelColor};font-size:10px;font-weight:800;line-height:1.2;text-align:center;">
                ${esc(name)}
              </div>
            </div>
            <div style="padding:7px 5px;font-size:10px;font-weight:700;line-height:1.3;text-align:center;color:${C.ink};background:${C.soft};">
              ${esc(name)}
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
}

function pageShell(dir: 'rtl' | 'ltr', logoSrc: string, markSrc: string, inner: string): string {
  return `
  <div class="qazan-pdf-page" style="
    width:${A4_W}px;height:${A4_H}px;overflow:hidden;box-sizing:border-box;
    background:${C.white};color:${C.ink};font-family:'Cairo',Tahoma,Arial,sans-serif;
    position:relative;direction:${dir};
  ">
    <div style="height:6px;background:${C.accent};"></div>
    <div style="padding:20px 28px 28px;height:calc(100% - 6px);box-sizing:border-box;display:flex;flex-direction:column;">
      ${pageHeader(logoSrc, markSrc)}
      <div style="flex:1;min-height:0;">${inner}</div>
    </div>
  </div>`;
}

function formatIssueDate(): string {
  return new Date().toLocaleString('en-GB', {
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function makeWebsiteQrDataUrl(): Promise<string> {
  const QRCode = (await import('qrcode')).default;
  return QRCode.toDataURL(SITE.website, {
    width: 220,
    margin: 1,
    color: { dark: '#111111', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
}

/**
 * 3 ورقات بدون تكرار:
 * 1) لوقو + عنوان السيارة مرة واحدة + صور
 * 2) لوقو + معلومات السيارة (هوية / بطارية / ألوان)
 * 3) لوقو + تجهيزات + الشركة + السعر + QR الموقع
 */
export async function downloadCarCatalogPdf(
  car: CarPdfSource,
  isEn: boolean,
  opts?: { displayCurrency?: DisplayCurrency },
) {
  const [{ default: html2canvas }, { jsPDF }, qrDataUrl] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
    makeWebsiteQrDataUrl(),
  ]);

  try {
    await document.fonts.load("700 14px 'Cairo'");
    await document.fonts.load("800 24px 'Cairo'");
    await document.fonts.ready;
  } catch {
    /* ignore */
  }

  const dir = isEn ? 'ltr' : 'rtl';
  const details = resolveCatalog(car, isEn);
  // اسم السيارة يبقى بالإنجليزية دائماً (حتى مع واجهة عربية)
  const title = `${details.makeEn} ${details.modelEn}`.trim();
  const trim = details.trim;
  const issueDate = formatIssueDate();
  const displayCurrency = opts?.displayCurrency ?? 'JOD';
  const baseCurrency = details.currency || 'JOD';
  const hasPrice = !details.sold && details.price > 0;
  const priceLabel = details.sold
    ? isEn
      ? 'Sold'
      : 'مباع'
    : hasPrice
      ? formatDisplayMoney(convertAmount(details.price, baseCurrency, displayCurrency), displayCurrency)
      : isEn
        ? 'Price on request'
        : 'السعر عند الاستفسار';
  /** إعلان مجاني لمعرض شريك: العرض باسم المعرض ورقمه، وبلا تمويل قازان */
  const location = 'location' in car ? car.location : null;
  const showroom = isTempCarAd(car)
    ? null
    : showroomContact({ showroomService: car.showroomService, branch: location });
  const seller = showroom
    ? [showroom.name, location?.address, location?.workingHours]
    : [
        isEn ? SITE.companyEn : SITE.companyAr,
        isEn ? SITE.addressEn : SITE.address,
        isEn ? SITE.hoursEn : SITE.hours,
      ];
  const monthlyFrom = hasPrice && !showroom ? await lowestMonthlyFromCalculator(details.price) : 0;
  const monthlyHtml =
    monthlyFrom > 0
      ? `<div style="font-size:12px;color:${C.muted};margin-top:4px;">
                ${isEn ? 'From' : 'قسط من'} ${esc(
                  formatDisplayMoney(convertAmount(monthlyFrom, baseCurrency, displayCurrency), displayCurrency),
                )} / ${isEn ? 'month' : 'شهر'} · ${FINANCE_YEARS_MAX} ${isEn ? 'yrs' : 'سنوات'}
              </div>`
      : '';

  const [logoSrc, markSrc, carImages] = await Promise.all([
    urlToDataUrl('/brand/qazan-logo-black.png').then((u) => u ?? absUrl('/brand/qazan-logo-black.png')),
    urlToDataUrl('/brand/qazan-mark.png').then((u) => u ?? absUrl('/brand/qazan-mark.png')),
    resolvePdfImages(details.images, 12),
  ]);
  const page1Images = carImages.slice(0, 9);
  const page2TopImages = carImages.slice(9, 12);

  // ——— 1: صور + عنوان السيارة (مرة واحدة فقط) ———
  const page1 = pageShell(
    dir,
    logoSrc,
    markSrc,
    `
      <div style="margin-bottom:12px;">
        <h1 style="margin:0;font-size:22px;font-weight:800;line-height:1.25;">${esc(title)}</h1>
        <p style="margin:4px 0 0;font-size:13px;font-weight:600;color:${C.muted};">${esc(trim)} · ${details.year}</p>
      </div>
      ${photosGridHtml(
        page1Images,
        page1Images.length <= 3 ? 220 : page1Images.length <= 6 ? 170 : 155,
        isEn ? 'No photos available for this car' : 'لا توجد صور لهذه السيارة',
      )}
    `,
  );

  // ——— 2: معلومات السيارة فقط (بدون إعادة العنوان/المواصفات المكررة) ———
  const page2 = pageShell(
    dir,
    logoSrc,
    markSrc,
    `
      ${
        page2TopImages.length
          ? `<div style="margin-bottom:14px;">${photosGridHtml(page2TopImages, 110, '')}</div>`
          : ''
      }

      <div style="font-size:11px;font-weight:800;color:${C.accent};margin-bottom:6px;">
        ${isEn ? 'Vehicle details' : 'معلومات السيارة'}
      </div>
      ${tableHtml(
        details.identity.filter((row) => row.label !== 'Color' && row.label !== 'اللون'),
      )}

      <div style="font-size:11px;font-weight:800;color:${C.accent};margin:14px 0 6px;">
        ${isEn ? 'Battery & power' : 'البطارية والطاقة'}
      </div>
      ${tableHtml(details.batteryRows)}
    `,
  );

  // ——— 3: ألوان مختارة + تجهيزات + الشركة + السعر + QR ———
  const page3 = pageShell(
    dir,
    logoSrc,
    markSrc,
    `
      <div style="height:100%;display:flex;flex-direction:column;">
        ${
          details.colors.length
            ? `<div style="margin-bottom:16px;">${colorCardsHtml(details.colors, isEn)}</div>`
            : ''
        }
        <div style="font-size:11px;font-weight:800;color:${C.accent};margin-bottom:6px;">
          ${isEn ? 'Features' : 'التجهيزات'}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
          ${details.features
            .map(
              (f) => `
            <div style="border:1px solid ${C.line};background:${C.soft};padding:6px 7px;font-size:10px;font-weight:700;">
              ${esc(f)}
            </div>`,
            )
            .join('')}
        </div>

        <div style="margin-top:auto;padding-top:18px;border-top:2px solid ${C.accent};">
          <div style="display:grid;grid-template-columns:1.15fr 0.85fr 90px;gap:12px;align-items:stretch;">
            <div style="border:1px solid ${C.line};padding:14px;">
              <div style="font-size:13px;font-weight:800;">${esc(seller[0] ?? '')}</div>
              <div style="font-size:11px;line-height:1.6;color:${C.muted};margin-top:4px;">
                ${seller[1] ? `${esc(seller[1])}<br/>` : ''}
                <span dir="ltr">${esc(showroom ? showroom.phone : SITE.phoneDisplay)}</span><br/>
                ${showroom ? '' : `<span dir="ltr">${esc(SITE.email)} · ${esc(SITE.instagramHandle)}</span><br/>`}
                <span dir="ltr">${esc(SITE.websiteDisplay)}</span><br/>
                ${esc(seller[2] ?? '')}
              </div>
            </div>

            <div style="border:1px solid ${C.line};background:${C.soft};padding:14px;">
              <div style="font-size:10px;font-weight:700;color:${C.muted};">${isEn ? 'Price' : 'السعر'}</div>
              <div style="font-size:${hasPrice ? 24 : 18}px;font-weight:800;color:${C.ink};margin-top:2px;">${esc(priceLabel)}</div>
              ${monthlyHtml}
              <div style="margin-top:10px;font-size:11px;font-weight:700;color:${C.accent};">
                ${isEn ? 'Catalog issue date' : 'تاريخ إصدار الكتالوج'}
              </div>
              <div style="font-size:12px;font-weight:700;margin-top:2px;">${esc(issueDate)}</div>
            </div>

            <div style="border:1px solid ${C.line};padding:8px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;">
              <img src="${qrDataUrl}" alt="QR" width="74" height="74" style="display:block;width:74px;height:74px;" />
              <div style="font-size:8px;font-weight:700;color:${C.muted};margin-top:4px;line-height:1.2;">
                ${isEn ? 'Scan website' : 'امسح للموقع'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  );

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;left:-12000px;top:0;z-index:-1;';
  wrap.innerHTML = page1 + page2 + page3;
  document.body.appendChild(wrap);

  try {
    await waitForImages(wrap);
    await new Promise((r) => setTimeout(r, 350));

    const pages = Array.from(wrap.querySelectorAll<HTMLElement>('.qazan-pdf-page'));
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i]!, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: C.white,
        logging: false,
        width: A4_W,
        height: A4_H,
        windowWidth: A4_W,
        windowHeight: A4_H,
        imageTimeout: 15000,
      });
      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
    }

    pdf.save(`Qazan-Quote-${details.makeEn}-${details.modelEn}-${details.year}.pdf`.replace(/\s+/g, '-'));
  } finally {
    wrap.remove();
  }
}
