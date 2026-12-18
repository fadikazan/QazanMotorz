/** ظهور أقسام الموقع ككل — المخفي يختفي من القوائم والرئيسية وصفحته ترجع 404 */
export const SITE_SECTION_KEYS = [
  'cars',
  'plates',
  'showrooms',
  'financing',
  'valuation',
  'charging',
  'wholesale',
  'sell',
  'homeInfo',
] as const;

export type SiteSectionKey = (typeof SITE_SECTION_KEYS)[number];

export type CatalogVisibility = Record<SiteSectionKey, boolean>;

export const CATALOG_VISIBILITY_KEY = 'catalog_visibility';

export const DEFAULT_CATALOG_VISIBILITY: CatalogVisibility = Object.fromEntries(
  SITE_SECTION_KEYS.map((k) => [k, true]),
) as CatalogVisibility;

export function normalizeCatalogVisibility(raw: unknown): CatalogVisibility {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    SITE_SECTION_KEYS.map((k) => [k, src[k] !== false]),
  ) as CatalogVisibility;
}
