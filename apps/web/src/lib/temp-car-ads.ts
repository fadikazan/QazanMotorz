/**
 * إعلانات سيارات كهربائية مؤقتة — صور + مواصفات للواجهة (تجريب).
 * عطّل عبر TEMP_ADS_ENABLED.
 */
import { TEMP_CAR_ADS_ENABLED } from './temp-ads';

export type CarSpec = { label: string; labelEn: string; value: string; valueEn: string };

export type TempCarAd = {
  id: string;
  slug: string;
  make: string;
  makeEn: string;
  model: string;
  modelEn: string;
  trim: string;
  trimEn: string;
  year: number;
  badge: string;
  badgeEn: string;
  headline: string;
  headlineEn: string;
  summary: string;
  summaryEn: string;
  cashPrice: number;
  currency: string;
  monthlyFrom: number;
  until: string;
  href: string;
  cover: string;
  gallery: string[];
  /** فيديو عرض المركبة (mp4) */
  video?: string;
  /** فيديو تدوير خارجي 360 (حلقة mp4) — اختياري */
  video360?: string;
  /** إطارات تدوير خارجي 360 — اختياري */
  spin360?: string[];
  /**
   * فيديو VR 360° equirectangular مستضاف على الموقع (mp4/webm)
   * يُعرض بمشغّل داخلي — سحب للنظر حول المشهد
   */
  vr360?: string;
  specs: CarSpec[];
  highlights: string[];
  highlightsEn: string[];
  /** لعرض السعر */
  chassis?: string;
  colorAr?: string;
  colorEn?: string;
  mileage?: number;
  /** غير مخصصة للسوق الأردني — يظهر شريط تنبيه */
  notForJordanMarket?: boolean;
  /** تم البيع */
  sold?: boolean;
  /** حقول كتالوج / عرض سعر */
  bodyAr?: string;
  bodyEn?: string;
  originAr?: string;
  originEn?: string;
  transmissionAr?: string;
  transmissionEn?: string;
  batteryTypeAr?: string;
  batteryTypeEn?: string;
  batteryCycles?: string;
  chargeHours?: string;
  paidCustoms?: boolean;
  licensed?: boolean;
  insured?: boolean;
  featuresAr?: string[];
  featuresEn?: string[];
  colorsAr?: string[];
  colorsEn?: string[];
};

const EV = '/ads/ev';

const VID = `${EV}/videos`;
/** مشهد VR 360° لورشة سيارات — بانوراما equirectangular مستضافة محلياً */
const DEMO_VR360 = `${EV}/vr360/car-autoshop.jpg`;

/**
 * وسائط تجريبية:
 * - VR 360° من ملفات الموقع نفسه لكل إعلان
 * - فيديو عرض عادي فقط عند وجود ملف مخصّص للموديل
 */
function mediaFor(slug: string): Pick<TempCarAd, 'video' | 'vr360'> {
  const videoMap: Record<string, string> = {
    'tesla-model-3-2025': `${VID}/tesla-model-3.mp4`,
    'hyundai-ioniq-5-2025': `${VID}/ioniq5.mp4`,
    'byd-seal-2025': `${VID}/byd-seal.mp4`,
    'bmw-ix-xdrive50-2025': `${VID}/bmw-ix.mp4`,
    'porsche-taycan-2025': `${VID}/porsche-taycan.mp4`,
  };
  return {
    ...(videoMap[slug] ? { video: videoMap[slug] } : {}),
    vr360: DEMO_VR360,
  };
}


const batterySpecs = (
  rangeKm: string,
  rangeEn: string,
  battery: string,
  batteryEn: string,
  power: string,
  powerEn: string,
  charge: string,
  chargeEn: string,
  drive: string,
  driveEn: string,
  seats = '5',
): CarSpec[] => [
  { label: 'المدى', labelEn: 'Range', value: rangeKm, valueEn: rangeEn },
  { label: 'البطارية', labelEn: 'Battery', value: battery, valueEn: batteryEn },
  { label: 'القوة', labelEn: 'Power', value: power, valueEn: powerEn },
  { label: 'الشحن السريع', labelEn: 'DC charge', value: charge, valueEn: chargeEn },
  { label: 'الدفع', labelEn: 'Drivetrain', value: drive, valueEn: driveEn },
  { label: 'الوقود', labelEn: 'Fuel', value: 'كهرباء 100%', valueEn: 'Full electric' },
  { label: 'المقاعد', labelEn: 'Seats', value: seats, valueEn: seats },
];

const rawTempCarAds: TempCarAd[] = [
  {
    id: 'car-tesla-model-3-2025',
    slug: 'tesla-model-3-2025',
    make: 'تسلا',
    makeEn: 'Tesla',
    model: 'موديل 3',
    modelEn: 'Model 3',
    trim: 'Long Range',
    trimEn: 'Long Range',
    year: 2025,
    badge: 'كهربائية',
    badgeEn: 'EV',
    headline: 'تسلا موديل 3 Long Range 2025 — أداء هادئ ومدى طويل',
    headlineEn: 'Tesla Model 3 Long Range 2025 — quiet power, long range',
    summary:
      'سيدان كهربائية بالكامل مع شحن سريع، تحديثات برمجية، وتجربة قيادة رقمية. متخصصة في المعرض ضمن مجموعة المركبات الكهربائية فقط.',
    summaryEn:
      'Full electric sedan with fast charging, OTA updates, and a digital drive experience. EV-only inventory.',
    cashPrice: 29900,
    currency: 'JOD',
    monthlyFrom: 420,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/tesla-model-3.jpg`,
    gallery: [`${EV}/tesla-model-3.jpg`, `${EV}/interior-ev.jpg`, `${EV}/supercharger.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~620 كم', '~620 km', '75 كيلوواط.س', '75 kWh', '~346 حصان', '~346 hp', 'حتى 250 كيلوواط', 'Up to 250 kW', 'خلفي', 'RWD'),
    highlights: ['شحن فائق السرعة', 'Autopilot', 'سقف زجاجي', 'صفر انبعاثات'],
    highlightsEn: ['Ultra-fast charging', 'Autopilot', 'Glass roof', 'Zero emissions'],
    chassis: '5YJ3E7EA0SF123401',
    colorAr: 'أبيض لؤلؤي',
    colorEn: 'Pearl White',
    mileage: 1200,
  },
  {
    id: 'car-tesla-model-y-2025',
    slug: 'tesla-model-y-2025',
    make: 'تسلا',
    makeEn: 'Tesla',
    model: 'موديل Y',
    modelEn: 'Model Y',
    trim: 'Long Range AWD',
    trimEn: 'Long Range AWD',
    year: 2025,
    badge: 'عائلية EV',
    badgeEn: 'Family EV',
    headline: 'موديل Y — مساحة عائلية بطاقة كهربائية',
    headlineEn: 'Model Y — family space, electric energy',
    summary: 'كروس أوفر كهربائية للمسافات اليومية والرحلات مع صندوق خلفي واسع وشحن منزلي أو محطات عامة.',
    summaryEn: 'Electric crossover for daily miles and trips — roomy cargo and home or public charging.',
    cashPrice: 33900,
    currency: 'JOD',
    monthlyFrom: 475,
    until: '2026-12-31',
    href: '/financing',
    cover: `${EV}/tesla-model-y.jpg`,
    gallery: [`${EV}/tesla-model-y.jpg`, `${EV}/tesla-model-3.jpg`, `${EV}/supercharger.jpg`, `${EV}/charging-night.jpg`],
    specs: batterySpecs('~550 كم', '~550 km', '75 كيلوواط.س', '75 kWh', '~384 حصان', '~384 hp', 'حتى 250 كيلوواط', 'Up to 250 kW', 'رباعي', 'AWD'),
    highlights: ['مساحة عائلية', 'شحن منزلي', 'كاميرات محيطية', 'تحديثات عن بعد'],
    highlightsEn: ['Family space', 'Home charging', 'Surround cameras', 'OTA updates'],
    chassis: '7SAYGDEE0SF123402',
    colorAr: 'رمادي منتصف الليل',
    colorEn: 'Midnight Silver',
    mileage: 850,
  },
  {
    id: 'car-tesla-model-s-2025',
    slug: 'tesla-model-s-2025',
    make: 'تسلا',
    makeEn: 'Tesla',
    model: 'موديل S',
    modelEn: 'Model S',
    trim: 'Plaid',
    trimEn: 'Plaid',
    year: 2025,
    badge: 'أداء فائق',
    badgeEn: 'Hyper EV',
    headline: 'موديل S Plaid — تسارع خارق ومدى طويل',
    headlineEn: 'Model S Plaid — hyper acceleration, long range',
    summary: 'سيدان كهربائية فائقة الأداء بثلاث محركات ومدى يومي عملي للرحلات بين المدن.',
    summaryEn: 'Tri-motor performance EV sedan with usable long-range touring capability.',
    cashPrice: 72900,
    currency: 'JOD',
    monthlyFrom: 980,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/tesla-model-s-side.jpg`,
    gallery: [`${EV}/tesla-model-s-side.jpg`, `${EV}/tesla-model-s.jpg`, `${EV}/interior-ev.jpg`, `${EV}/supercharger.jpg`],
    specs: batterySpecs('~640 كم', '~640 km', '100 كيلوواط.س', '100 kWh', '~1020 حصان', '~1020 hp', 'حتى 250 كيلوواط', 'Up to 250 kW', 'رباعي', 'AWD'),
    highlights: ['0–100 في ~2 ثانية', 'يوك ستيرينغ', 'شاشة خلفية', 'تحديثات OTA'],
    highlightsEn: ['0–100 in ~2s', 'Yoke steering', 'Rear screen', 'OTA updates'],
    chassis: '5YJSA1E6XSF123403',
    colorAr: 'أزرق منتصف الليل',
    colorEn: 'Midnight Blue',
    mileage: 2100,
  },
  {
    id: 'car-tesla-model-x-2025',
    slug: 'tesla-model-x-2025',
    make: 'تسلا',
    makeEn: 'Tesla',
    model: 'موديل X',
    modelEn: 'Model X',
    trim: 'Long Range',
    trimEn: 'Long Range',
    year: 2025,
    badge: 'SUV فاخرة',
    badgeEn: 'Luxury SUV',
    headline: 'موديل X — أبواب جناح الصقر وعائلة كهربائية',
    headlineEn: 'Model X — falcon doors, electric family SUV',
    summary: 'SUV كهربائية بسبع مقاعد وأبواب جناح الصقر ومدى طويل للرحلات العائلية.',
    summaryEn: 'Seven-seat EV SUV with falcon-wing doors and long-range family touring.',
    cashPrice: 78900,
    currency: 'JOD',
    monthlyFrom: 1050,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/tesla-model-x.jpg`,
    gallery: [`${EV}/tesla-model-x.jpg`, `${EV}/tesla-model-y.jpg`, `${EV}/supercharger.jpg`, `${EV}/interior-ev.jpg`],
    specs: batterySpecs('~560 كم', '~560 km', '100 كيلوواط.س', '100 kWh', '~670 حصان', '~670 hp', 'حتى 250 كيلوواط', 'Up to 250 kW', 'رباعي', 'AWD', '7'),
    highlights: ['أبواب جناح الصقر', '7 مقاعد', 'زجاج بانورامي', 'Autopilot'],
    highlightsEn: ['Falcon-wing doors', '7 seats', 'Panoramic glass', 'Autopilot'],
    chassis: '7SAXCGEE0SF123404',
    colorAr: 'أسود',
    colorEn: 'Solid Black',
    mileage: 3400,
  },
  {
    id: 'car-ioniq5-2025',
    slug: 'hyundai-ioniq-5-2025',
    make: 'هيونداي',
    makeEn: 'Hyundai',
    model: 'أيونيك 5',
    modelEn: 'Ioniq 5',
    trim: 'Long Range AWD',
    trimEn: 'Long Range AWD',
    year: 2025,
    badge: 'شحن فائق',
    badgeEn: 'Ultra-fast charge',
    headline: 'أيونيك 5 — منصة E-GMP وشحن 800 فولت',
    headlineEn: 'Ioniq 5 — E-GMP platform & 800V charging',
    summary: 'تصميم مستقبلي وشحن سريع جداً عبر منصة 800 فولت — طابع كهربائي صريح للاستخدام اليومي.',
    summaryEn: 'Futuristic design and very fast 800V charging — pure EV character for daily use.',
    cashPrice: 27900,
    currency: 'JOD',
    monthlyFrom: 395,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/ioniq5.jpg`,
    gallery: [`${EV}/ioniq5.jpg`, `${EV}/ioniq6.jpg`, `${EV}/charging.jpg`, `${EV}/supercharger.jpg`],
    specs: batterySpecs('~480 كم', '~480 km', '77.4 كيلوواط.س', '77.4 kWh', '~305 حصان', '~305 hp', 'حتى 350 كيلوواط', 'Up to 350 kW', 'رباعي', 'AWD'),
    highlights: ['شحن 800 فولت', 'V2L', 'مقصورة واسعة', 'ADAS متقدم'],
    highlightsEn: ['800V charging', 'V2L', 'Spacious cabin', 'Advanced ADAS'],
    chassis: 'KM8KNDAF0SU123405',
    colorAr: 'رمادي رقمي',
    colorEn: 'Digital Teal',
    mileage: 980,
  },
  {
    id: 'car-ioniq6-2025',
    slug: 'hyundai-ioniq-6-2025',
    make: 'هيونداي',
    makeEn: 'Hyundai',
    model: 'أيونيك 6',
    modelEn: 'Ioniq 6',
    trim: 'Ultimate',
    trimEn: 'Ultimate',
    year: 2025,
    badge: 'كفاءة عالية',
    badgeEn: 'Efficiency',
    headline: 'أيونيك 6 — انسيابية كهربائية ومدى ممتاز',
    headlineEn: 'Ioniq 6 — aero EV efficiency, excellent range',
    summary: 'سيدان كهربائية انسيابية بمنصة 800 فولت ومدى يومي مريح للرحلات الطويلة.',
    summaryEn: 'Streamlined EV sedan on 800V architecture with strong real-world range.',
    cashPrice: 26900,
    currency: 'JOD',
    monthlyFrom: 380,
    until: '2026-12-31',
    href: '/inventory',
    cover: `${EV}/ioniq6.jpg`,
    gallery: [`${EV}/ioniq6.jpg`, `${EV}/ioniq5.jpg`, `${EV}/charging-night.jpg`, `${EV}/interior-ev.jpg`],
    specs: batterySpecs('~610 كم', '~610 km', '77.4 كيلوواط.س', '77.4 kWh', '~225 حصان', '~225 hp', 'حتى 350 كيلوواط', 'Up to 350 kW', 'خلفي', 'RWD'),
    highlights: ['معامل سحب منخفض', 'شحن 800 فولت', 'مقاعد مريحة', 'مساعدات قيادة'],
    highlightsEn: ['Low drag', '800V charging', 'Comfort seats', 'Driver assists'],
    chassis: 'KM8KRDAF0SU123406',
    colorAr: 'أبيض قطبي',
    colorEn: 'Serenity White',
    mileage: 1500,
  },
  {
    id: 'car-ev6-2025',
    slug: 'kia-ev6-2025',
    make: 'كيا',
    makeEn: 'Kia',
    model: 'EV6',
    modelEn: 'EV6',
    trim: 'GT-Line',
    trimEn: 'GT-Line',
    year: 2025,
    badge: 'أداء EV',
    badgeEn: 'EV performance',
    headline: 'كيا EV6 GT-Line — خطوط رياضية وطاقة نظيفة',
    headlineEn: 'Kia EV6 GT-Line — sporty lines, clean power',
    summary: 'كروس كهربائية بشخصية رياضية ومدى عملي مع شحن سريع على شبكة المحطات.',
    summaryEn: 'Sporty electric crossover with practical range and fast public charging.',
    cashPrice: 28900,
    currency: 'JOD',
    monthlyFrom: 410,
    until: '2026-12-31',
    href: '/contact',
    cover: `${EV}/ev6.jpg`,
    gallery: [`${EV}/ev6.jpg`, `${EV}/kia-ev9.jpg`, `${EV}/ioniq5.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~500 كم', '~500 km', '77.4 كيلوواط.س', '77.4 kWh', '~325 حصان', '~325 hp', 'حتى 240 كيلوواط', 'Up to 240 kW', 'رباعي', 'AWD'),
    highlights: ['تصميم رياضي', 'شحن سريع', 'مقاعد مريحة', 'أنظمة سلامة'],
    highlightsEn: ['Sporty design', 'Fast charge', 'Comfort seats', 'Safety suite'],
    chassis: 'KNDC34LA0S7123407',
    colorAr: 'أخضر غابة',
    colorEn: 'Yacht Blue',
    mileage: 2200,
  },
  {
    id: 'car-ev9-2025',
    slug: 'kia-ev9-2025',
    make: 'كيا',
    makeEn: 'Kia',
    model: 'EV9',
    modelEn: 'EV9',
    trim: 'GT-Line',
    trimEn: 'GT-Line',
    year: 2025,
    badge: 'عائلية كبيرة',
    badgeEn: '3-row EV',
    headline: 'كيا EV9 — ثلاث صفوف مقاعد بطاقة كهربائية',
    headlineEn: 'Kia EV9 — three-row electric family SUV',
    summary: 'SUV كهربائية بثلاث صفوف ومساحة شحن ضخمة — مثالية للعائلات الكبيرة.',
    summaryEn: 'Three-row electric SUV with huge cabin space — ideal for large families.',
    cashPrice: 42900,
    currency: 'JOD',
    monthlyFrom: 595,
    until: '2026-12-31',
    href: '/financing',
    cover: `${EV}/kia-ev9.jpg`,
    gallery: [`${EV}/kia-ev9.jpg`, `${EV}/ev6.jpg`, `${EV}/charging.jpg`, `${EV}/supercharger.jpg`],
    specs: batterySpecs('~505 كم', '~505 km', '99.8 كيلوواط.س', '99.8 kWh', '~385 حصان', '~385 hp', 'حتى 210 كيلوواط', 'Up to 210 kW', 'رباعي', 'AWD', '7'),
    highlights: ['7 مقاعد', 'شحن سريع', 'مقصورة واسعة', 'ADAS متقدم'],
    highlightsEn: ['7 seats', 'Fast charge', 'Spacious cabin', 'Advanced ADAS'],
    chassis: 'KNDC4RLA0S7123408',
    colorAr: 'رمادي قمري',
    colorEn: 'Iceberg Green',
    mileage: 600,
  },
  {
    id: 'car-byd-atto3-2025',
    slug: 'byd-atto-3-2025',
    make: 'بي واي دي',
    makeEn: 'BYD',
    model: 'أتو 3',
    modelEn: 'Atto 3',
    trim: 'Design',
    trimEn: 'Design',
    year: 2025,
    badge: 'قيمة EV',
    badgeEn: 'EV value',
    headline: 'BYD أتّو 3 — تقنية Blade Battery بسعر أوضح',
    headlineEn: 'BYD Atto 3 — Blade Battery, clearer value',
    summary: 'كروس كهربائية ببطارية Blade الشهيرة ومدى يومي مريح — خيار عملي للتحول الكامل للكهرباء.',
    summaryEn: 'Electric crossover with Blade Battery and solid daily range — a practical full-EV switch.',
    cashPrice: 21900,
    currency: 'JOD',
    monthlyFrom: 310,
    until: '2026-12-31',
    href: '/inventory',
    cover: `${EV}/byd-atto3.jpg`,
    gallery: [`${EV}/byd-atto3.jpg`, `${EV}/byd-seal.jpg`, `${EV}/byd-han.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~420 كم', '~420 km', '60.5 كيلوواط.س', '60.5 kWh', '~204 حصان', '~204 hp', 'حتى 88 كيلوواط', 'Up to 88 kW', 'أمامي', 'FWD'),
    highlights: ['Blade Battery', 'ضمان بطارية طويل', 'شاشة دوّارة', 'هدوء تام'],
    highlightsEn: ['Blade Battery', 'Long battery warranty', 'Rotating screen', 'Silent cabin'],
    chassis: 'LGXCE4CB0S0123409',
    colorAr: 'أزرق سماوي',
    colorEn: 'Surf Blue',
    mileage: 4100,
  },
  {
    id: 'car-byd-seal-2025',
    slug: 'byd-seal-2025',
    make: 'بي واي دي',
    makeEn: 'BYD',
    model: 'سيل',
    modelEn: 'Seal',
    trim: 'Excellence AWD',
    trimEn: 'Excellence AWD',
    year: 2025,
    badge: 'سيدان EV',
    badgeEn: 'EV sedan',
    headline: 'BYD Seal — سيدان كهربائية بأداء رياضي',
    headlineEn: 'BYD Seal — sporty electric sedan',
    summary: 'سيدان كهربائية بمنصة e-Platform 3.0 وبطارية Blade ومدى قوي للاستخدام اليومي.',
    summaryEn: 'Electric sedan on e-Platform 3.0 with Blade Battery and strong daily range.',
    cashPrice: 25900,
    currency: 'JOD',
    monthlyFrom: 365,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/byd-seal.jpg`,
    gallery: [`${EV}/byd-seal.jpg`, `${EV}/byd-han.jpg`, `${EV}/byd-atto3.jpg`, `${EV}/charging-night.jpg`],
    specs: batterySpecs('~520 كم', '~520 km', '82.5 كيلوواط.س', '82.5 kWh', '~530 حصان', '~530 hp', 'حتى 150 كيلوواط', 'Up to 150 kW', 'رباعي', 'AWD'),
    highlights: ['Blade Battery', 'دفع رباعي', 'تصميم رياضي', 'شاشة كبيرة'],
    highlightsEn: ['Blade Battery', 'AWD', 'Sporty design', 'Large screen'],
    chassis: 'LGXCE4CB0S0123410',
    colorAr: 'رمادي فضّي',
    colorEn: 'Atlantis Gray',
    mileage: 1750,
  },
  {
    id: 'car-byd-han-2025',
    slug: 'byd-han-2025',
    make: 'بي واي دي',
    makeEn: 'BYD',
    model: 'هان',
    modelEn: 'Han',
    trim: 'EV Flagship',
    trimEn: 'EV Flagship',
    year: 2025,
    badge: 'فاخرة EV',
    badgeEn: 'Flagship EV',
    headline: 'BYD Han — فخامة صينية كهربائية بمدى طويل',
    headlineEn: 'BYD Han — electric flagship luxury, long range',
    summary: 'سيدان كهربائية فاخرة بمقصورة واسعة وبطارية Blade ومدى ممتاز للرحلات.',
    summaryEn: 'Flagship electric sedan with a spacious cabin, Blade Battery, and strong touring range.',
    cashPrice: 31900,
    currency: 'JOD',
    monthlyFrom: 450,
    until: '2026-12-31',
    href: '/financing',
    cover: `${EV}/byd-han.jpg`,
    gallery: [`${EV}/byd-han.jpg`, `${EV}/byd-seal.jpg`, `${EV}/charging.jpg`, `${EV}/interior-ev.jpg`],
    specs: batterySpecs('~580 كم', '~580 km', '85.4 كيلوواط.س', '85.4 kWh', '~517 حصان', '~517 hp', 'حتى 120 كيلوواط', 'Up to 120 kW', 'رباعي', 'AWD'),
    highlights: ['مقصورة فاخرة', 'Blade Battery', 'هدوء فائق', 'ADAS'],
    highlightsEn: ['Luxury cabin', 'Blade Battery', 'Whisper quiet', 'ADAS'],
    chassis: 'LGXCE4CB0S0123411',
    colorAr: 'أسود لامع',
    colorEn: 'Time Gray',
    mileage: 2900,
  },
  {
    id: 'car-bmw-ix-2025',
    slug: 'bmw-ix-xdrive50-2025',
    make: 'بي إم دبليو',
    makeEn: 'BMW',
    model: 'iX',
    modelEn: 'iX',
    trim: 'xDrive50',
    trimEn: 'xDrive50',
    year: 2025,
    badge: 'فاخرة EV',
    badgeEn: 'Luxury EV',
    headline: 'BMW iX xDrive50 — فخامة كهربائية بلا ضجيج',
    headlineEn: 'BMW iX xDrive50 — silent electric luxury',
    summary: 'SUV فاخرة كهربائية بالكامل مع دفع رباعي ومدى طويل — تجربة اقتناء هادئة وحديثة.',
    summaryEn: 'Full-electric luxury SUV with AWD and long range — calm, modern ownership.',
    cashPrice: 58900,
    currency: 'JOD',
    monthlyFrom: 820,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/bmw-ix.jpg`,
    gallery: [`${EV}/bmw-ix.jpg`, `${EV}/bmw-i4-real.jpg`, `${EV}/eqe.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~540 كم', '~540 km', '105.2 كيلوواط.س', '105.2 kWh', '~516 حصان', '~516 hp', 'حتى 200 كيلوواط', 'Up to 200 kW', 'رباعي', 'AWD'),
    highlights: ['دفع رباعي كهربائي', 'مقصورة فاخرة', 'شحن سريع', 'صوت Bowers & Wilkins'],
    highlightsEn: ['Electric AWD', 'Luxury cabin', 'Fast charge', 'Bowers & Wilkins'],
    chassis: 'WBX11CF05S5E23412',
    colorAr: 'رمادي فضائي',
    colorEn: 'Storm Bay',
    mileage: 1800,
  },
  {
    id: 'car-bmw-i4-2025',
    slug: 'bmw-i4-m50-2025',
    make: 'بي إم دبليو',
    makeEn: 'BMW',
    model: 'i4',
    modelEn: 'i4',
    trim: 'M50',
    trimEn: 'M50',
    year: 2025,
    badge: 'رياضية EV',
    badgeEn: 'Sport EV',
    headline: 'BMW i4 M50 — سيدان رياضية كهربائية',
    headlineEn: 'BMW i4 M50 — electric sport sedan',
    summary: 'كوبيه سيدان كهربائية بشخصية M ومدى عملي وشحن سريع على الطريق.',
    summaryEn: 'Electric gran coupe with M character, usable range, and fast road charging.',
    cashPrice: 49900,
    currency: 'JOD',
    monthlyFrom: 695,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/bmw-i4-real.jpg`,
    gallery: [`${EV}/bmw-i4-real.jpg`, `${EV}/bmw-ix.jpg`, `${EV}/porsche-taycan-side.jpg`, `${EV}/charging-night.jpg`],
    specs: batterySpecs('~450 كم', '~450 km', '83.9 كيلوواط.س', '83.9 kWh', '~544 حصان', '~544 hp', 'حتى 205 كيلوواط', 'Up to 205 kW', 'رباعي', 'AWD'),
    highlights: ['شخصية M', 'تسارع حاد', 'شاسيه رياضي', 'شحن سريع'],
    highlightsEn: ['M character', 'Sharp acceleration', 'Sport chassis', 'Fast charge'],
    chassis: 'WBY11CF05S5E23413',
    colorAr: 'أزرق بحري',
    colorEn: 'Isle of Man Green',
    mileage: 3200,
  },
  {
    id: 'car-eqe-2025',
    slug: 'mercedes-eqe-2025',
    make: 'مرسيدس',
    makeEn: 'Mercedes-Benz',
    model: 'EQE',
    modelEn: 'EQE',
    trim: '350+',
    trimEn: '350+',
    year: 2025,
    badge: 'سيدان EV',
    badgeEn: 'EV sedan',
    headline: 'مرسيدس EQE — أناقة كهربائية على الطريق',
    headlineEn: 'Mercedes EQE — electric elegance on the road',
    summary: 'سيدان كهربائية فاخرة بهوية EQ ومدى عملي للشحن السريع بين المدن.',
    summaryEn: 'Luxury electric sedan with EQ identity and practical fast-charge range between cities.',
    cashPrice: 54900,
    currency: 'JOD',
    monthlyFrom: 760,
    until: '2026-12-31',
    href: '/financing',
    cover: `${EV}/eqe.jpg`,
    gallery: [`${EV}/eqe.jpg`, `${EV}/mercedes-eqs.jpg`, `${EV}/mercedes-eqb.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~590 كم', '~590 km', '90.6 كيلوواط.س', '90.6 kWh', '~292 حصان', '~292 hp', 'حتى 170 كيلوواط', 'Up to 170 kW', 'خلفي', 'RWD'),
    highlights: ['تصميم EQ', 'هدوء فائق', 'شاشات متصلة', 'مساعدات قيادة'],
    highlightsEn: ['EQ design', 'Whisper quiet', 'Connected screens', 'Driver assists'],
    chassis: 'W1K6G7GB0SA123414',
    colorAr: 'فضي قطبي',
    colorEn: 'High-Tech Silver',
    mileage: 2400,
  },
  {
    id: 'car-eqs-2025',
    slug: 'mercedes-eqs-2025',
    make: 'مرسيدس',
    makeEn: 'Mercedes-Benz',
    model: 'EQS',
    modelEn: 'EQS',
    trim: '450+',
    trimEn: '450+',
    year: 2025,
    badge: 'فاخرة عليا',
    badgeEn: 'Flagship',
    headline: 'مرسيدس EQS — قمة الفخامة الكهربائية',
    headlineEn: 'Mercedes EQS — peak electric luxury',
    summary: 'سيدان كهربائية فارهة بشاشة Hyperscreen ومدى استثنائي وراحة من الدرجة الأولى.',
    summaryEn: 'Flagship electric sedan with Hyperscreen, exceptional range, and first-class comfort.',
    cashPrice: 89900,
    currency: 'JOD',
    monthlyFrom: 1180,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/mercedes-eqs.jpg`,
    gallery: [`${EV}/mercedes-eqs.jpg`, `${EV}/eqe.jpg`, `${EV}/bmw-ix.jpg`, `${EV}/supercharger.jpg`],
    specs: batterySpecs('~720 كم', '~720 km', '107.8 كيلوواط.س', '107.8 kWh', '~333 حصان', '~333 hp', 'حتى 200 كيلوواط', 'Up to 200 kW', 'خلفي', 'RWD'),
    highlights: ['Hyperscreen', 'مدى استثنائي', 'تعليق هوائي', 'فخامة EQ'],
    highlightsEn: ['Hyperscreen', 'Exceptional range', 'Air suspension', 'EQ luxury'],
    chassis: 'W1K6G7GB0SA123415',
    colorAr: 'أسود أوبسيديان',
    colorEn: 'Obsidian Black',
    mileage: 1100,
  },
  {
    id: 'car-porsche-taycan-2025',
    slug: 'porsche-taycan-2025',
    make: 'بورشه',
    makeEn: 'Porsche',
    model: 'تايكان',
    modelEn: 'Taycan',
    trim: 'Turbo',
    trimEn: 'Turbo',
    year: 2025,
    badge: 'رياضية نخبوية',
    badgeEn: 'Sports EV',
    headline: 'بورشه تايكان Turbo — كهرباء بروح رياضية',
    headlineEn: 'Porsche Taycan Turbo — electric with sports DNA',
    summary: 'سيدان رياضية كهربائية بمنصة 800 فولت وشحن فائق وتجربة قيادة بورشه الأصيلة.',
    summaryEn: '800V sports EV sedan with ultra-fast charging and authentic Porsche dynamics.',
    cashPrice: 109900,
    currency: 'JOD',
    monthlyFrom: 1420,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/porsche-taycan-side.jpg`,
    gallery: [`${EV}/porsche-taycan-side.jpg`, `${EV}/porsche-taycan.jpg`, `${EV}/audi-etron-gt.jpg`, `${EV}/charging-night.jpg`],
    specs: batterySpecs('~450 كم', '~450 km', '93.4 كيلوواط.س', '93.4 kWh', '~680 حصان', '~680 hp', 'حتى 270 كيلوواط', 'Up to 270 kW', 'رباعي', 'AWD'),
    highlights: ['منصة 800 فولت', 'أداء Turbo', 'شاسيه رياضي', 'شحن فائق'],
    highlightsEn: ['800V platform', 'Turbo performance', 'Sport chassis', 'Ultra-fast charge'],
    chassis: 'WP0ZZZAY0SSA23416',
    colorAr: 'أحمر كارمين',
    colorEn: 'Carmine Red',
    mileage: 900,
  },
  {
    id: 'car-audi-etron-gt-2025',
    slug: 'audi-e-tron-gt-2025',
    make: 'أودي',
    makeEn: 'Audi',
    model: 'e-tron GT',
    modelEn: 'e-tron GT',
    trim: 'quattro',
    trimEn: 'quattro',
    year: 2025,
    badge: 'تصميم جراند تورر',
    badgeEn: 'Grand tourer',
    headline: 'أودي e-tron GT — أناقة كهربائية بأداء quattro',
    headlineEn: 'Audi e-tron GT — electric elegance, quattro punch',
    summary: 'جراند تورر كهربائية بتصميم جريء ومنصة مشتركة مع تايكان وشحن 800 فولت.',
    summaryEn: 'Electric grand tourer with bold design, Taycan-related platform, and 800V charging.',
    cashPrice: 79900,
    currency: 'JOD',
    monthlyFrom: 1060,
    until: '2026-12-31',
    href: '/financing',
    cover: `${EV}/audi-etron-gt.jpg`,
    gallery: [`${EV}/audi-etron-gt.jpg`, `${EV}/audi-q8-etron.jpg`, `${EV}/porsche-taycan-side.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~470 كم', '~470 km', '93.4 كيلوواط.س', '93.4 kWh', '~476 حصان', '~476 hp', 'حتى 270 كيلوواط', 'Up to 270 kW', 'رباعي', 'quattro'),
    highlights: ['تصميم جريء', 'quattro', 'شحن 800 فولت', 'صوت Bang & Olufsen'],
    highlightsEn: ['Bold design', 'quattro', '800V charging', 'Bang & Olufsen'],
    chassis: 'WAUZZZF2XSN123417',
    colorAr: 'رمادي داكن',
    colorEn: 'Daytona Gray',
    mileage: 1600,
  },
  {
    id: 'car-vw-id4-2025',
    slug: 'volkswagen-id4-2025',
    make: 'فولكسفاغن',
    makeEn: 'Volkswagen',
    model: 'ID.4',
    modelEn: 'ID.4',
    trim: 'Pro Performance',
    trimEn: 'Pro Performance',
    year: 2025,
    badge: 'عائلية عملية',
    badgeEn: 'Practical EV',
    headline: 'فولكسفاغن ID.4 — كروس كهربائية عملية يومياً',
    headlineEn: 'Volkswagen ID.4 — practical everyday EV crossover',
    summary: 'كروس كهربائية بمساحة عائلية ومدى مريح وتقنية ID للمستخدم اليومي.',
    summaryEn: 'Family EV crossover with comfortable range and ID tech for daily drivers.',
    cashPrice: 24900,
    currency: 'JOD',
    monthlyFrom: 350,
    until: '2026-12-31',
    href: '/inventory',
    cover: `${EV}/vw-id4.jpg`,
    gallery: [`${EV}/vw-id4.jpg`, `${EV}/nissan-ariya.jpg`, `${EV}/ford-mache-2.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~520 كم', '~520 km', '77 كيلوواط.س', '77 kWh', '~204 حصان', '~204 hp', 'حتى 135 كيلوواط', 'Up to 135 kW', 'خلفي', 'RWD'),
    highlights: ['مساحة عائلية', 'مدى مريح', 'تكلفة تشغيل منخفضة', 'ضمان بطارية'],
    highlightsEn: ['Family space', 'Solid range', 'Low running cost', 'Battery warranty'],
    chassis: 'WVWZZZE2XSP123418',
    colorAr: 'أزرق محيط',
    colorEn: 'Blue Dusk',
    mileage: 5200,
  },
  {
    id: 'car-ford-mache-2025',
    slug: 'ford-mustang-mach-e-2025',
    make: 'فورد',
    makeEn: 'Ford',
    model: 'موستانج Mach-E',
    modelEn: 'Mustang Mach-E',
    trim: 'GT',
    trimEn: 'GT',
    year: 2025,
    badge: 'شخصية موستانج',
    badgeEn: 'Mustang DNA',
    headline: 'موستانج Mach-E GT — روح رياضية كهربائية',
    headlineEn: 'Mustang Mach-E GT — electric Mustang spirit',
    summary: 'كروس كهربائية بشخصية موستانج وأداء GT ومدى عملي للاستخدام اليومي.',
    summaryEn: 'Electric crossover with Mustang character, GT performance, and usable daily range.',
    cashPrice: 35900,
    currency: 'JOD',
    monthlyFrom: 505,
    until: '2026-12-31',
    href: '/booking',
    cover: `${EV}/ford-mache-2.jpg`,
    gallery: [`${EV}/ford-mache-2.jpg`, `${EV}/rivian-r1t.jpg`, `${EV}/vw-id4.jpg`, `${EV}/supercharger.jpg`],
    specs: batterySpecs('~430 كم', '~430 km', '91 كيلوواط.س', '91 kWh', '~480 حصان', '~480 hp', 'حتى 150 كيلوواط', 'Up to 150 kW', 'رباعي', 'AWD'),
    highlights: ['شخصية GT', 'تسارع قوي', 'مقصورة حديثة', 'تطبيق FordPass'],
    highlightsEn: ['GT character', 'Strong acceleration', 'Modern cabin', 'FordPass app'],
    chassis: '3FMTK4SX0SMA23419',
    colorAr: 'أحمر ريسينغ',
    colorEn: 'Rapid Red',
    mileage: 3800,
  },
  {
    id: 'car-volvo-ex30-2025',
    slug: 'volvo-ex30-2025',
    make: 'فولفو',
    makeEn: 'Volvo',
    model: 'EX30',
    modelEn: 'EX30',
    trim: 'Twin Motor Performance',
    trimEn: 'Twin Motor Performance',
    year: 2025,
    badge: 'مدمجة فاخرة',
    badgeEn: 'Compact luxury',
    headline: 'فولفو EX30 — مدمجة كهربائية بأمان فولفو',
    headlineEn: 'Volvo EX30 — compact EV with Volvo safety',
    summary: 'كروس مدمجة كهربائية بتصميم اسكندنافي وأمان متقدم ومدى يومي ممتاز.',
    summaryEn: 'Compact electric crossover with Scandinavian design, advanced safety, and strong daily range.',
    cashPrice: 23900,
    currency: 'JOD',
    monthlyFrom: 335,
    until: '2026-12-31',
    href: '/contact',
    cover: `${EV}/volvo-ex30.jpg`,
    gallery: [`${EV}/volvo-ex30.jpg`, `${EV}/polestar-2-real.jpg`, `${EV}/nissan-ariya.jpg`, `${EV}/charging.jpg`],
    specs: batterySpecs('~460 كم', '~460 km', '69 كيلوواط.س', '69 kWh', '~428 حصان', '~428 hp', 'حتى 153 كيلوواط', 'Up to 153 kW', 'رباعي', 'AWD'),
    highlights: ['أمان فولفو', 'تصميم مدمج', 'تسارع حاد', 'تطبيق Volvo Cars'],
    highlightsEn: ['Volvo safety', 'Compact design', 'Sharp acceleration', 'Volvo Cars app'],
    chassis: 'YV1XZEDE0S1123420',
    colorAr: 'رمادي ضباب',
    colorEn: 'Cloud Blue',
    mileage: 700,
  },
];


/** سيارات تجريبية غير مخصصة للسوق الأردني */
const NOT_FOR_JORDAN_SLUGS = new Set([
  'tesla-model-s-2025',
  'tesla-model-x-2025',
  'porsche-taycan-2025',
  'audi-e-tron-gt-2025',
  'mercedes-eqs-2025',
  'bmw-ix-xdrive50-2025',
  'ford-mustang-mach-e-2025',
]);

/** سيارات تم بيعها */
const SOLD_SLUGS = new Set([
  'tesla-model-3-2025',
  'hyundai-ioniq-5-2025',
  'byd-atto-3-2025',
  'kia-ev6-2025',
  'volkswagen-id4-2025',
]);

/** إثراء الإعلانات بوسائط الفيديو و360 للتجريب */
export const tempCarAds: TempCarAd[] = rawTempCarAds.map((car) => ({
  ...car,
  ...mediaFor(car.slug),
  notForJordanMarket: car.notForJordanMarket ?? NOT_FOR_JORDAN_SLUGS.has(car.slug),
  sold: car.sold ?? SOLD_SLUGS.has(car.slug),
}));

export function activeTempCarAds(): TempCarAd[] {
  if (!TEMP_CAR_ADS_ENABLED) return [];
  const today = new Date().toISOString().slice(0, 10);
  return tempCarAds
    .filter((car) => car.until >= today)
    .sort((a, b) => Number(Boolean(a.sold)) - Number(Boolean(b.sold)));
}

export function getTempCarAd(slug: string): TempCarAd | undefined {
  return activeTempCarAds().find((c) => c.slug === slug);
}

/** بيانات عرض السعر للمركبة */
export function getCarQuoteMeta(car: TempCarAd) {
  const seed = car.id.replace(/\D/g, '').padStart(6, '0').slice(-6);
  return {
    make: car.make,
    makeEn: car.makeEn,
    model: car.model,
    modelEn: car.modelEn,
    trim: car.trim,
    year: car.year,
    chassis: car.chassis ?? `LS6A2E0F${seed}Z`,
    colorAr: car.colorAr ?? 'أبيض',
    colorEn: car.colorEn ?? 'White',
    mileage: car.mileage ?? 0,
    price: car.cashPrice,
    currency: car.currency,
  };
}

const EV_IMAGE_POOL = [
  'tesla-model-3.jpg',
  'tesla-model-y.jpg',
  'tesla-model-s.jpg',
  'tesla-model-s-side.jpg',
  'tesla-model-x.jpg',
  'ioniq5.jpg',
  'ioniq6.jpg',
  'ev6.jpg',
  'kia-ev9.jpg',
  'byd-atto3.jpg',
  'byd-seal.jpg',
  'byd-han.jpg',
  'bmw-ix.jpg',
  'bmw-i4.jpg',
  'bmw-i4-real.jpg',
  'porsche-taycan.jpg',
  'porsche-taycan-side.jpg',
  'polestar-2.jpg',
  'polestar-2-real.jpg',
  'vw-id4.jpg',
  'mercedes-eqs.jpg',
  'mercedes-eqb.jpg',
  'audi-etron-gt.jpg',
  'audi-q8-etron.jpg',
  'lucid-air.jpg',
  'lucid-air-real.jpg',
  'ford-mache.jpg',
  'ford-mache-2.jpg',
  'nissan-ariya.jpg',
  'mg4.jpg',
  'volvo-ex30.jpg',
  'zeekr-001.jpg',
  'genesis-gv60.jpg',
  'rivian-r1t.jpg',
  'eqe.jpg',
  'interior-ev.jpg',
  'ev-cabin.jpg',
  'charging.jpg',
  'charging-night.jpg',
  'supercharger.jpg',
].map((f) => `${EV}/${f}`);

const DEFAULT_FEATURES_AR = [
  'كاميرا 360',
  'ABS',
  'وسائد هوائية',
  'مثبت سرعة',
  'حساسات أمامية وخلفية',
  'تحذير نقطة عمياء',
  'مقاعد جلد كهربائية',
  'مرايا كهربائية',
  'شاشة لمس كبيرة',
  'إضاءة LED',
  'نظام صوتي',
  'زر تشغيل',
  'USB Type-C',
  'مساحات استشعار مطر',
  'Auto Hold',
  'نظام توفير طاقة',
];

const DEFAULT_FEATURES_EN = [
  '360 Camera',
  'ABS',
  'Airbags',
  'Cruise Control',
  'Front & rear sensors',
  'Blind spot warning',
  'Electric leather seats',
  'Electric mirrors',
  'Large touch screen',
  'LED lights',
  'Sound system',
  'Engine start button',
  'USB Type-C',
  'Rain-sensing wipers',
  'Auto Hold',
  'Energy saving mode',
];

function yesNo(v: boolean | undefined, isEn: boolean, fallback = true): string {
  const val = v ?? fallback;
  if (isEn) return val ? 'Yes' : 'No';
  return val ? 'نعم' : 'لا';
}

function specValue(car: TempCarAd, labelEn: string): string | undefined {
  return car.specs.find((s) => s.labelEn.toLowerCase() === labelEn.toLowerCase())?.valueEn
    ?? car.specs.find((s) => s.labelEn.toLowerCase().includes(labelEn.toLowerCase()))?.valueEn;
}

function specValueAr(car: TempCarAd, labelEn: string): string | undefined {
  const s = car.specs.find((s) => s.labelEn.toLowerCase() === labelEn.toLowerCase())
    ?? car.specs.find((s) => s.labelEn.toLowerCase().includes(labelEn.toLowerCase()));
  return s?.value;
}

/** صور الكتالوج — حتى 30 صورة (معرض السيارة أولاً ثم صور إضافية للتجريب) */
export function getCatalogImages(car: TempCarAd, target = 30): string[] {
  const primary = Array.from(new Set([car.cover, ...(car.gallery || [])]));
  const out = [...primary];
  for (const img of EV_IMAGE_POOL) {
    if (out.length >= target) break;
    if (!out.includes(img)) out.push(img);
  }
  while (out.length < target) out.push(out[out.length % Math.max(primary.length, 1)]!);
  return out.slice(0, target);
}

/** بيانات كتالوج/عرض سعر موسّعة */
export function getCarCatalogDetails(car: TempCarAd, isEn: boolean) {
  const meta = getCarQuoteMeta(car);
  const range = isEn ? specValue(car, 'Range') : specValueAr(car, 'Range');
  const battery = isEn ? specValue(car, 'Battery') : specValueAr(car, 'Battery');
  const power = isEn ? specValue(car, 'Power') : specValueAr(car, 'Power');
  const charge = isEn ? specValue(car, 'DC charge') : specValueAr(car, 'DC charge');
  const drive = isEn ? specValue(car, 'Drivetrain') : specValueAr(car, 'Drivetrain');
  const seats = isEn ? specValue(car, 'Seats') : specValueAr(car, 'Seats');

  const identity = [
    { label: isEn ? 'Maker' : 'الشركة', value: meta.makeEn },
    { label: isEn ? 'Model' : 'الموديل', value: `${meta.modelEn} ${car.trimEn}` },
    { label: isEn ? 'Year' : 'سنة الصنع', value: String(meta.year) },
    {
      label: isEn ? 'Body' : 'الهيكل',
      value: isEn ? car.bodyEn ?? 'EV Hatch / Crossover' : car.bodyAr ?? 'كهربائية — هاتش/كروس',
    },
    { label: isEn ? 'Condition' : 'الحالة', value: isEn ? 'Used / Showroom' : 'مستعملة / معرض' },
    {
      label: isEn ? 'Kilometres' : 'العداد',
      value: `${meta.mileage.toLocaleString('en-US')} km`,
    },
    {
      label: isEn ? 'Transmission' : 'ناقل الحركة',
      value: isEn ? car.transmissionEn ?? 'Automatic' : car.transmissionAr ?? 'أوتوماتيك',
    },
    { label: isEn ? 'Fuel' : 'الوقود', value: isEn ? 'Electric' : 'كهرباء' },
    { label: isEn ? 'Color' : 'اللون', value: isEn ? meta.colorEn : meta.colorAr },
    {
      label: isEn ? 'Origin' : 'المنشأ',
      value: isEn ? car.originEn ?? 'China / EU / USA' : car.originAr ?? 'الصين / أوروبا / أمريكا',
    },
    { label: isEn ? 'Paid customs?' : 'مدفوعة الجمرك؟', value: yesNo(car.paidCustoms, isEn, true) },
    { label: isEn ? 'Licensed?' : 'مرخّصة؟', value: yesNo(car.licensed, isEn, false) },
    { label: isEn ? 'Insured?' : 'مؤمّنة؟', value: yesNo(car.insured, isEn, false) },
  ];

  const batteryRows = [
    { label: isEn ? 'Range / charge' : 'المدى لكل شحنة', value: range ?? '—' },
    { label: isEn ? 'Battery capacity' : 'سعة البطارية', value: battery ?? '—' },
    {
      label: isEn ? 'Battery type' : 'نوع البطارية',
      value: isEn
        ? car.batteryTypeEn ?? 'Lithium iron phosphate / Li-ion'
        : car.batteryTypeAr ?? 'فوسفات حديد ليثيوم / ليثيوم أيون',
    },
    {
      label: isEn ? 'Battery cycles' : 'دورات البطارية',
      value: car.batteryCycles ?? (isEn ? 'Up to 1500 cycles' : 'حتى 1500 دورة'),
    },
    {
      label: isEn ? 'AC charge time' : 'زمن الشحن المنزلي',
      value: car.chargeHours ?? (isEn ? '~6–8 hours' : '~6–8 ساعات'),
    },
    { label: isEn ? 'DC fast charge' : 'الشحن السريع', value: charge ?? '—' },
    { label: isEn ? 'Power' : 'القوة', value: power ?? '—' },
    { label: isEn ? 'Drivetrain' : 'الدفع', value: drive ?? '—' },
    { label: isEn ? 'Seats' : 'المقاعد', value: seats ?? '5' },
  ];

  const features = isEn
    ? car.featuresEn?.length
      ? car.featuresEn
      : [...(car.highlightsEn || []), ...DEFAULT_FEATURES_EN].slice(0, 20)
    : car.featuresAr?.length
      ? car.featuresAr
      : [...(car.highlights || []), ...DEFAULT_FEATURES_AR].slice(0, 20);

  // لا تُحقن ألوان افتراضية إذا لم تُحدَّد — حتى يظهر PDF الألوان المختارة فقط
  const colors = isEn
    ? car.colorsEn?.length
      ? car.colorsEn
      : meta.colorEn
        ? [meta.colorEn]
        : []
    : car.colorsAr?.length
      ? car.colorsAr
      : meta.colorAr
        ? [meta.colorAr]
        : [];

  return {
    meta,
    identity,
    batteryRows,
    features: Array.from(new Set(features)),
    colors,
    price: meta.price,
    currency: meta.currency,
    monthlyFrom: car.monthlyFrom,
  };
}
