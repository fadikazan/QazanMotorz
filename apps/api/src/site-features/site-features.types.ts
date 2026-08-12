/** أزرار/خدمات الطلبات الظاهرة على صفحات السيارات */
export type SiteActionFeatures = {
  /** حجز موعد معاينة */
  booking: boolean;
  /** تحميل كتالوج PDF */
  catalogPdf: boolean;
  /** دفع عربون */
  deposit: boolean;
  /** طلب تمويل + قسم عروض البنوك */
  financing: boolean;
};

export const DEFAULT_SITE_ACTION_FEATURES: SiteActionFeatures = {
  booking: true,
  catalogPdf: true,
  deposit: true,
  financing: true,
};

export function normalizeSiteActionFeatures(
  raw: unknown,
): SiteActionFeatures {
  const src =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    booking: src.booking !== false,
    catalogPdf: src.catalogPdf !== false,
    deposit: src.deposit !== false,
    financing: src.financing !== false,
  };
}
