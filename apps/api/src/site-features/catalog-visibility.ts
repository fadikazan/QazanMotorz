/** ظهور أقسام السيارات والأرقام على الموقع ككل */
export type CatalogVisibility = {
  cars: boolean;
  plates: boolean;
};

export const CATALOG_VISIBILITY_KEY = 'catalog_visibility';

export const DEFAULT_CATALOG_VISIBILITY: CatalogVisibility = {
  cars: true,
  plates: true,
};

export function normalizeCatalogVisibility(raw: unknown): CatalogVisibility {
  const src =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    cars: src.cars !== false,
    plates: src.plates !== false,
  };
}
