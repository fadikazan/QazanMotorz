const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    // بيانات حية دائماً — حتى يظهر تعديل الفرع/الموقع فوراً في العرض
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export type PremiumPlateOffer = {
  id: string;
  number: string;
  code: string;
  digits: string;
  price: number;
  currency: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  discountAmount: number;
  bundlePrice?: number | null;
  isActive?: boolean;
  isSold?: boolean;
};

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

/** ظهور أقسام الموقع — تُدار من «واجهة الموقع» في لوحة الإدارة */
export type CatalogVisibility = Record<SiteSectionKey, boolean>;

export const DEFAULT_CATALOG_VISIBILITY = Object.fromEntries(
  SITE_SECTION_KEYS.map((k) => [k, true]),
) as CatalogVisibility;

export async function getCatalogVisibility(): Promise<CatalogVisibility> {
  try {
    const v = await apiFetch<Partial<CatalogVisibility>>('/site-features/catalog');
    return Object.fromEntries(
      SITE_SECTION_KEYS.map((k) => [k, v[k] !== false]),
    ) as CatalogVisibility;
  } catch {
    return { ...DEFAULT_CATALOG_VISIBILITY };
  }
}

/** أرقام الباقة من السيرفر فقط — بدون احتياطي محلي حتى لا تظهر باقة لرقم غير متاح */
export async function getBundlePlates(carPrice: number): Promise<PremiumPlateOffer[]> {
  if (!(carPrice > 0)) return [];
  try {
    const list = await apiFetch<PremiumPlateOffer[]>(
      `/plates?carPrice=${encodeURIComponent(String(carPrice))}`,
    );
    return Array.isArray(list) ? list.filter((p) => Number(p.price) > 0) : [];
  } catch {
    return [];
  }
}

/** كتالوج الأرقام للبيع من الـ API (مع احتياطي محلي عند فشل الشبكة فقط) */
export async function getCatalogPlates() {
  const { samplePlates } = await import('@/lib/plates');
  type Listing = (typeof samplePlates)[number];
  try {
    const list = await apiFetch<
      Array<
        PremiumPlateOffer & {
          noteAr?: string;
          noteEn?: string;
          sortOrder?: number;
        }
      >
    >('/plates?all=1');
    if (Array.isArray(list)) {
      return list.map((p, i): Listing => ({
        id: p.id,
        number: p.number,
        code: p.code,
        digits: p.digits,
        price: p.price,
        currency: 'JOD',
        listedAt: `2026-01-${String(((p.sortOrder ?? i) % 28) + 1).padStart(2, '0')}`,
        sold: Boolean(p.isSold),
        noteAr: p.noteAr,
        noteEn: p.noteEn,
        discountType: p.discountType,
        discountValue: p.discountValue,
      }));
    }
  } catch {
    /* احتياطي */
  }
  return samplePlates;
}

export interface CarListResponse {
  data: Array<{
    id: string;
    internalCode: string;
    title: string;
    make: string;
    model: string;
    year: number;
    mileage: number;
    zeroKm?: boolean;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    status: string;
    badge?: string | null;
    listedAt?: string | null;
    hasCarseer?: boolean;
    fuelType: string;
    transmission: string;
    bundleActive?: boolean;
    bundlePlateId?: string | null;
    bundlePlateNumber?: string | null;
    bundlePlatePrice?: number | null;
    bundlePrice?: number | null;
    branch?: {
      id: string;
      name: string;
      address?: string | null;
      mapUrl?: string | null;
    } | null;
  }>;
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export function getCars(params?: Record<string, string>) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return apiFetch<CarListResponse>(`/cars${qs}`);
}

export type PublicCarMake = {
  id: string;
  name: string;
  logo?: string | null;
  models?: Array<{ id: string; name: string }>;
};

export function getCarMakes() {
  return apiFetch<PublicCarMake[]>('/cars/makes');
}

export function searchCars(q: string) {
  return apiFetch<Array<Record<string, unknown>>>(`/cars/search?q=${encodeURIComponent(q)}`);
}

export function subscribePriceAlert(carId: string, body: { phone: string; name?: string }) {
  return apiFetch<{ ok: boolean }>(`/cars/${carId}/price-alerts`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/** سيارة صورة الواجهة المختارة من الإدارة — null للاختيار التلقائي */
export async function getHomeHeroCarId(): Promise<string | null> {
  try {
    return (await apiFetch<{ carId: string | null }>('/site-features/hero')).carId;
  } catch {
    return null;
  }
}

export type HomeValueItem = { title: string; desc: string; visible: boolean };

/** نصوص الرئيسية من الإدارة — النص الفارغ يعني الافتراضي */
export type HomeContent = {
  heroTitle: string;
  valuesVisible: boolean;
  valuesEyebrow: string;
  valuesTitle: string;
  values: HomeValueItem[];
};

export async function getHomeContent(): Promise<HomeContent | null> {
  try {
    return await apiFetch<HomeContent>('/site-features/home-content');
  } catch {
    return null;
  }
}

export function getCar(id: string) {
  return apiFetch<Record<string, unknown>>(`/cars/${id}`);
}

export type PublicBranch = {
  id: string;
  name: string;
  logoUrl?: string | null;
  address?: string | null;
  city?: string | null;
  locationLabel?: string | null;
  phone?: string | null;
  workingHours?: string | null;
  description?: string | null;
  lat?: number | null;
  lng?: number | null;
  mapUrl?: string | null;
  carsCount?: number;
};

export function getBranches() {
  return apiFetch<PublicBranch[]>('/branches');
}

export function getFinancingQuote(body: {
  carValue: number;
  downPayment: number;
  months: number;
  partnerId?: string;
}) {
  return apiFetch<{
    monthlyInstallment: number;
    totalCost: number;
    currency: string;
  }>('/financing/quote', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function createCustomer(body: {
  fullName: string;
  phone: string;
  email?: string;
  nationalId?: string;
  address?: string;
  source?: 'website' | 'whatsapp' | 'phone' | 'walk_in' | 'referral' | 'ad' | 'wholesale' | 'other';
  notes?: string;
}) {
  return apiFetch<{ id: string }>('/customers', {
    method: 'POST',
    body: JSON.stringify({ ...body, source: body.source ?? 'website' }),
  });
}

export function createLead(body: {
  customerId: string;
  carId?: string;
  source?: string;
  requestType?:
    | 'booking'
    | 'purchase'
    | 'whatsapp'
    | 'sell'
    | 'find_car'
    | 'financing'
    | 'contact';
  interestLevel?: string;
  interestNote?: string;
  expectedValue?: number;
  nextFollowupAt?: string;
}) {
  return apiFetch('/leads', { method: 'POST', body: JSON.stringify(body) });
}

export function createFinancingRequest(body: {
  customerId: string;
  carId: string;
  carValue: number;
  downPayment: number;
  months: number;
  monthlyIncome?: number;
  employer?: string;
  partnerId?: string;
}) {
  return apiFetch<{ id: string }>('/financing/requests', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function createAppointment(body: {
  carId: string;
  customerId: string;
  branchId: string;
  scheduledAt: string;
  notes?: string;
}) {
  return apiFetch<{ id: string }>('/appointments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getTenant() {
  return apiFetch<{ id: string; branches: Array<{ id: string; name: string }> }>(
    '/tenants/current',
  );
}

export type FinancingPartnerPublic = {
  id: string;
  slug?: string | null;
  name: string;
  nameAr?: string;
  nameEn?: string;
  logoUrl?: string | null;
  website?: string | null;
  productAr?: string | null;
  productEn?: string | null;
  formalNameAr?: string | null;
  rateFromLabelAr?: string | null;
  rateFromLabelEn?: string | null;
  details?: string | null;
  minDownPaymentPct?: number;
  profitRate?: number | null;
  type?: string;
};

export function getFinancingPartners() {
  return apiFetch<FinancingPartnerPublic[]>('/financing/partners');
}

export type SiteActionFeatures = {
  booking: boolean;
  catalogPdf: boolean;
  deposit: boolean;
  financing: boolean;
};

export const DEFAULT_SITE_ACTION_FEATURES: SiteActionFeatures = {
  booking: true,
  catalogPdf: true,
  deposit: true,
  financing: true,
};

export async function getSiteActionFeatures(): Promise<SiteActionFeatures> {
  try {
    const f = await apiFetch<Partial<SiteActionFeatures>>('/site-features');
    return {
      booking: f.booking !== false,
      catalogPdf: f.catalogPdf !== false,
      deposit: f.deposit !== false,
      financing: f.financing !== false,
    };
  } catch {
    return { ...DEFAULT_SITE_ACTION_FEATURES };
  }
}

export function getWholesaleCatalog() {
  return apiFetch<Array<Record<string, unknown>>>('/wholesale/catalog');
}

export async function loginUser(identifier: string, password: string, totpCode?: string) {
  return apiFetch<{
    accessToken: string;
    requires2fa?: boolean;
    user?: { id: string; fullName?: string; email?: string };
  }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password, totpCode }),
  });
}

export async function registerUser(body: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}) {
  return apiFetch<{
    accessToken: string;
    user?: { id: string; fullName?: string; email?: string };
  }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type ValuationTradeInOption = {
  id: string;
  title: string;
  year: number;
  cashPrice: number;
  currency: string;
  cover: string | null;
  difference: number;
  tradeInCredit: number;
};

export type ValuationEstimate = {
  estimateLow: number;
  estimateMid: number;
  estimateHigh: number;
  currency: string;
  marketPrice: number;
  validHours: number;
  expiresAt: string;
  source: string;
  disclaimerAr: string;
  disclaimerEn: string;
  tradeInOptions: ValuationTradeInOption[];
};

export function estimateValuation(body: {
  makeName: string;
  modelName: string;
  year: number;
  mileage: number;
  condition: string;
}) {
  return apiFetch<ValuationEstimate>('/valuation/estimate', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function uploadValuationPhotos(files: File[]) {
  const form = new FormData();
  for (const f of files) form.append('files', f);
  const res = await fetch(`${API_URL}/valuation/upload`, {
    method: 'POST',
    body: form,
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Upload failed: ${res.status}${text ? ` ${text}` : ''}`);
  }
  return res.json() as Promise<{ files: Array<{ url: string; originalName: string }> }>;
}

export function submitValuationRequest(body: {
  makeName: string;
  modelName: string;
  year: number;
  mileage: number;
  condition: string;
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  tradeInCarId?: string;
  trimName?: string;
  colorExterior?: string;
  colorInterior?: string;
  fuelType?: string;
  transmission?: string;
  bodyType?: string;
  plateNumber?: string;
  vin?: string;
  city?: string;
  hasAccident?: boolean;
  keysCount?: number;
  exteriorImages: string[];
  interiorImages: string[];
  inspectionImages?: string[];
}) {
  return apiFetch<ValuationEstimate & { id: string; status: string }>(
    '/valuation/requests',
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}
