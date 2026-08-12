/**
 * إعلانات مؤقتة للواجهة — عطّل الكل بتعيين TEMP_ADS_ENABLED = false
 * إعلانات السيارات التجريبية منفصلة عبر TEMP_CAR_ADS_ENABLED
 */
export const TEMP_ADS_ENABLED = true;

/** سيارات Tesla/تجريبية في المخزون — معطّلة بعد استيراد معرض الحدائق */
export const TEMP_CAR_ADS_ENABLED = false;

export type TempAd = {
  id: string;
  title: string;
  titleEn: string;
  desc: string;
  descEn: string;
  cta: string;
  ctaEn: string;
  href: string;
  until: string;
  badge: string;
  badgeEn: string;
  tone: 'primary' | 'accent' | 'dark';
};

export const topBannerAd: TempAd = {
  id: 'banner-cars-2026',
  title: 'قازان موتورز — سيارات · تمويل · خدمة فاخرة',
  titleEn: 'Qazan Motors — Cars · Finance · Premium service',
  desc: 'تصفّح المخزون واختر السيارة المناسبة لك — كاش أو تقسيط',
  descEn: 'Browse inventory and pick the right car — cash or finance',
  cta: 'تصفّح السيارات',
  ctaEn: 'Browse cars',
  href: '/inventory',
  until: '2026-12-31',
  badge: 'معرض',
  badgeEn: 'Showroom',
  tone: 'accent',
};

export const tempAds: TempAd[] = [
  {
    id: 'ad-inspect',
    title: 'فحص شامل مع كل سيارة',
    titleEn: 'Full inspection with every car',
    desc: 'نوضح حالة السيارة والمواصفات بشفافية قبل الشراء',
    descEn: 'Clear condition and specs before you buy',
    cta: 'تواصل معنا',
    ctaEn: 'Contact us',
    href: '/contact',
    until: '2026-12-31',
    badge: 'ثقة',
    badgeEn: 'Trust',
    tone: 'accent',
  },
  {
    id: 'ad-finance',
    title: 'تمويل سيارات — دفعة من 15%',
    titleEn: 'Car financing — from 15% down',
    desc: 'احسب القسط الشهري واختر المدة المناسبة لميزانيتك',
    descEn: 'Estimate monthly payments for the term that fits your budget',
    cta: 'احسب القسط',
    ctaEn: 'Calculate',
    href: '/financing',
    until: '2026-12-31',
    badge: 'تمويل',
    badgeEn: 'Finance',
    tone: 'primary',
  },
  {
    id: 'ad-trade',
    title: 'بدّل سيارتك بموديل جديد',
    titleEn: 'Trade your car for a new model',
    desc: 'تقييم مجاني واستبدال ضمن مخزون المعرض',
    descEn: 'Free valuation and trade-in toward showroom inventory',
    cta: 'اطلب تقييم',
    ctaEn: 'Get valuation',
    href: '/valuation',
    until: '2026-12-31',
    badge: 'استبدال',
    badgeEn: 'Trade-in',
    tone: 'dark',
  },
  {
    id: 'ad-test',
    title: 'احجز معاينة هذا الأسبوع',
    titleEn: 'Book a viewing this week',
    desc: 'تعال للمعرض وشوف السيارة عن قرب قبل القرار',
    descEn: 'Visit the showroom and see the car up close before you decide',
    cta: 'احجز معاينة',
    ctaEn: 'Book viewing',
    href: '/booking',
    until: '2026-12-31',
    badge: 'معاينة',
    badgeEn: 'Viewing',
    tone: 'accent',
  },
];

export function activeTopBanner(): TempAd | null {
  if (!TEMP_ADS_ENABLED) return null;
  const today = new Date().toISOString().slice(0, 10);
  return topBannerAd.until >= today ? topBannerAd : null;
}

export function activeTempAds(): TempAd[] {
  if (!TEMP_ADS_ENABLED) return [];
  const today = new Date().toISOString().slice(0, 10);
  return tempAds.filter((ad) => ad.until >= today);
}
