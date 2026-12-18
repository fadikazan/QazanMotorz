/** تقرير Carseer + الترخيص + مواصفات إضافية — كما يرجعها الـ API */
export type CarExtras = {
  carseerReportUrl: string | null;
  carseerOwners: number | null;
  carseerAccidents: number | null;
  transferFee: number | null;
  licenseFee: number | null;
  licensedUntil: string | null;
  origin: string | null;
  engineCc: number | null;
  cylinders: number | null;
  horsepower: number | null;
  batteryKwh: number | null;
  rangeKm: number | null;
  features: string[];
  importantDetails: Array<{ url: string; caption: string }>;
  priceIncludesTax: boolean | null;
  priceIncludesTransfer: boolean | null;
  insuranceType: string | null;
  publishedAt: string | null;
};

type Label = { ar: string; en: string };

export const FUEL_LABELS: Record<string, Label> = {
  electric: { ar: 'كهرباء', en: 'Electric' },
  hybrid: { ar: 'هايبرد', en: 'Hybrid' },
  petrol: { ar: 'بنزين', en: 'Petrol' },
  diesel: { ar: 'ديزل', en: 'Diesel' },
  plugin_hybrid: { ar: 'هايبرد قابل للشحن', en: 'Plug-in hybrid' },
};

export const INSURANCE_LABELS: Record<string, Label> = {
  comprehensive: { ar: 'تأمين شامل', en: 'Comprehensive insurance' },
  compulsory: { ar: 'تأمين إلزامي', en: 'Compulsory insurance' },
  none: { ar: 'غير مؤمّنة', en: 'Not insured' },
};

/** «السعر شامل الضريبة · غير شامل نقل الملكية» — null إن لم تُحدَّد */
export function priceClarity(extras: CarExtras | undefined, isEn: boolean) {
  if (!extras) return null;
  const part = (v: boolean | null, ar: string, en: string) =>
    v == null ? null : isEn ? `${v ? 'Includes' : 'Excludes'} ${en}` : `${v ? 'شامل' : 'غير شامل'} ${ar}`;
  const parts = [
    part(extras.priceIncludesTax, 'الضريبة', 'tax'),
    part(extras.priceIncludesTransfer, 'نقل الملكية', 'ownership transfer'),
  ].filter(Boolean);
  if (!parts.length) return null;
  return `${isEn ? 'Price: ' : 'السعر '}${parts.join(' · ')}`;
}

export const ORIGIN_LABELS: Record<string, Label> = {
  gcc: { ar: 'خليجي', en: 'GCC' },
  us: { ar: 'أمريكي', en: 'American' },
  eu: { ar: 'أوروبي', en: 'European' },
  korea: { ar: 'كوري', en: 'Korean' },
  china: { ar: 'صيني', en: 'Chinese' },
  japan: { ar: 'ياباني', en: 'Japanese' },
  agency: { ar: 'وكالة', en: 'Local dealer' },
  other: { ar: 'أخرى', en: 'Other' },
};

const FEATURE_LABELS: Record<string, Label> = {
  sunroof: { ar: 'فتحة سقف', en: 'Sunroof' },
  panoramic: { ar: 'سقف بانوراما', en: 'Panoramic roof' },
  leather: { ar: 'فرش جلد', en: 'Leather seats' },
  power_seats: { ar: 'مقاعد كهربائية', en: 'Power seats' },
  heated_seats: { ar: 'مقاعد مدفأة', en: 'Heated seats' },
  cooled_seats: { ar: 'مقاعد مبردة', en: 'Ventilated seats' },
  camera360: { ar: 'كاميرا 360', en: '360° camera' },
  rear_camera: { ar: 'كاميرا خلفية', en: 'Rear camera' },
  sensors: { ar: 'حساسات اصطفاف', en: 'Parking sensors' },
  auto_park: { ar: 'اصطفاف ذاتي', en: 'Self parking' },
  cruise: { ar: 'مثبت سرعة', en: 'Cruise control' },
  adaptive_cruise: { ar: 'مثبت سرعة تكيفي', en: 'Adaptive cruise' },
  lane_assist: { ar: 'مساعد المسار', en: 'Lane assist' },
  blind_spot: { ar: 'مراقبة النقطة العمياء', en: 'Blind-spot monitor' },
  keyless: { ar: 'دخول وتشغيل بدون مفتاح', en: 'Keyless entry & start' },
  carplay: { ar: 'Apple CarPlay / Android Auto', en: 'Apple CarPlay / Android Auto' },
  navigation: { ar: 'نظام ملاحة', en: 'Navigation' },
  hud: { ar: 'شاشة أمامية HUD', en: 'Head-up display' },
  wireless_charge: { ar: 'شحن لاسلكي', en: 'Wireless charging' },
  premium_audio: { ar: 'نظام صوت مميز', en: 'Premium audio' },
  power_tailgate: { ar: 'صندوق كهربائي', en: 'Power tailgate' },
  ambient_light: { ar: 'إضاءة داخلية', en: 'Ambient lighting' },
  led: { ar: 'إضاءة LED', en: 'LED lights' },
};

export function featureLabel(key: string, isEn: boolean) {
  const hit = FEATURE_LABELS[key];
  return hit ? (isEn ? hit.en : hit.ar) : key;
}

export function originLabel(key: string | null, isEn: boolean) {
  if (!key) return null;
  const hit = ORIGIN_LABELS[key];
  return hit ? (isEn ? hit.en : hit.ar) : key;
}

/** YYYY-MM → «آب 2027» */
export function formatMonthYear(value: string | null, isEn: boolean) {
  const m = value?.match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleDateString(isEn ? 'en-GB' : 'ar-JO', {
    month: 'long',
    year: 'numeric',
  });
}

const num = (v: unknown) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

export function parseCarExtras(raw: Record<string, unknown>): CarExtras {
  return {
    carseerReportUrl: str(raw.carseerReportUrl),
    carseerOwners: num(raw.carseerOwners),
    carseerAccidents: num(raw.carseerAccidents),
    transferFee: num(raw.transferFee),
    licenseFee: num(raw.licenseFee),
    licensedUntil: str(raw.licensedUntil),
    origin: str(raw.origin),
    engineCc: num(raw.engineCc),
    cylinders: num(raw.cylinders),
    horsepower: num(raw.horsepower),
    batteryKwh: num(raw.batteryKwh),
    rangeKm: num(raw.rangeKm),
    features: Array.isArray(raw.features) ? raw.features.filter((f): f is string => typeof f === 'string') : [],
    importantDetails: Array.isArray(raw.importantDetails)
      ? (raw.importantDetails as Array<{ url?: unknown; caption?: unknown }>)
          .filter((d) => typeof d?.url === 'string' && d.url)
          .map((d) => ({ url: d.url as string, caption: str(d.caption) ?? '' }))
      : [],
    priceIncludesTax: typeof raw.priceIncludesTax === 'boolean' ? raw.priceIncludesTax : null,
    priceIncludesTransfer:
      typeof raw.priceIncludesTransfer === 'boolean' ? raw.priceIncludesTransfer : null,
    insuranceType: str(raw.insuranceType),
    publishedAt: str(raw.publishedAt),
  };
}
