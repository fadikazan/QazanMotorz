const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1';
const TOKEN_KEY = 'qazan_token';
const REFRESH_KEY = 'qazan_refresh';
const SESSION_DAYS = 30;

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

function saveSession(accessToken: string, refreshToken?: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  document.cookie = `qazan_auth=1; path=/; max-age=${60 * 60 * 24 * SESSION_DAYS}; SameSite=Lax`;
}

function endSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  document.cookie = 'qazan_auth=; path=/; max-age=0';
  window.location.href = '/login';
}

let refreshing: Promise<boolean> | null = null;

/** يجدّد رمز الدخول القصير بالرمز الطويل — طلب واحد حتى لو فشلت عدة طلبات معاً */
function refreshSession(): Promise<boolean> {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return Promise.resolve(false);
  refreshing ??= fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) return false;
      const data = (await res.json()) as { accessToken: string; refreshToken: string };
      saveSession(data.accessToken, data.refreshToken);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** fetch برمز الدخول؛ عند انتهاء صلاحيته يجدّده ويعيد الطلب مرة، وإلا يرجع لصفحة الدخول */
export async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const send = () => {
    const token = getToken();
    return fetch(url, {
      ...init,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
  };
  let res = await send();
  if (res.status === 401 && typeof window !== 'undefined') {
    if (await refreshSession()) res = await send();
    if (res.status === 401) {
      endSession();
      throw new Error('انتهت الجلسة — سجّل الدخول مجدداً');
    }
  }
  return res;
}

export async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await authFetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let msg = text;
    try {
      const j = JSON.parse(text) as { message?: string | string[] };
      if (Array.isArray(j.message)) msg = j.message.join(' · ');
      else if (typeof j.message === 'string') msg = j.message;
    } catch {
      /* نص خام */
    }
    throw new Error(msg || `API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function login(identifier: string, password: string, totpCode?: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password, totpCode }),
  });
  if (!res.ok) throw new Error('Login failed');
  const data = await res.json();
  if (data.requires2fa) return data;
  saveSession(data.accessToken, data.refreshToken);
  return data;
}

export function logout() {
  endSession();
}

export interface DashboardStats {
  availableCars: number;
  soldCars: number;
  newCustomers: number;
  newLeads: number;
  financingRequests: number;
  pendingAppointments?: number;
  upcomingAppointments?: Array<{
    id: string;
    scheduledAt: string;
    status: string;
    customer?: { fullName?: string | null; phone?: string | null } | null;
    car?: {
      year?: number | null;
      make?: { name?: string | null } | null;
      model?: { name?: string | null } | null;
    } | null;
    branch?: { name?: string | null } | null;
  }>;
  overdueInstallments: number;
  dueToday: number;
  collectedThisMonth: number;
  revenueThisMonth: number;
  expensesThisMonth: number;
  profitThisMonth: number;
}

export type InsuranceCompany = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  detailsThirdParty?: string | null;
  detailsComprehensive?: string | null;
  isIslamic?: boolean;
  isActive?: boolean;
  sortOrder?: number;
};

export type InspectionProvider = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  details?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};

export type WarrantyCompany = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  details?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};

export type CarWarrantyPriceRow = {
  companyId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  details?: string | null;
  price: number;
};

export type FinancingBankPartner = {
  id: string;
  slug?: string | null;
  name: string;
  nameAr: string;
  nameEn: string;
  logoUrl?: string | null;
  website?: string | null;
  productAr?: string | null;
  productEn?: string | null;
  formalNameAr?: string | null;
  rateFromLabelAr?: string | null;
  rateFromLabelEn?: string | null;
  details?: string | null;
  isHalal?: boolean;
  minDownPaymentPct?: number;
  availableTerms?: number[];
  profitRate?: number | null;
  adminFee?: number | null;
  isActive?: boolean;
  sortOrder?: number;
};

export type CarInsurancePriceRow = {
  companyId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  detailsThirdParty?: string | null;
  detailsComprehensive?: string | null;
  price: number;
  thirdPartyPrice?: number;
  comprehensivePrice?: number;
};

export type CarInspectionPriceRow = {
  providerId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoUrl: string;
  website?: string | null;
  description?: string | null;
  price: number;
};

export type CarListItem = {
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
  fuelType: string;
  transmission: string;
  customsStatus?: 'free' | 'cleared';
};

/** Carseer + الترخيص + مواصفات إضافية — null يمسح */
export type CarExtras = {
  carseerReportUrl?: string | null;
  carseerOwners?: number | null;
  carseerAccidents?: number | null;
  transferFee?: number | null;
  licenseFee?: number | null;
  licensedUntil?: string | null;
  origin?: string | null;
  engineCc?: number | null;
  cylinders?: number | null;
  horsepower?: number | null;
  batteryKwh?: number | null;
  rangeKm?: number | null;
  features?: string[];
  importantDetails?: Array<{ url: string; caption?: string }>;
  priceIncludesTax?: boolean | null;
  priceIncludesTransfer?: boolean | null;
  insuranceType?: string | null;
};

/** خدمة سيارة المعرض الشريك — null لسيارات قازان */
export type ShowroomService = 'free' | 'pro';

export type CarDetail = CarExtras & {
  showroomService?: ShowroomService | null;
  id: string;
  internalCode: string;
  title: string;
  year: number;
  mileage: number;
  zeroKm?: boolean;
  cashPrice: number;
  currency: string;
  monthlyInstallment: number | null;
  cover?: string | null;
  status: string;
  fuelType: string;
  transmission: string;
  vin?: string | null;
  plateNumber?: string | null;
  colorExterior?: string | null;
  colorInterior?: string | null;
  availableColors?: string[];
  interiorByExterior?: Record<string, string>;
  bundleActive?: boolean;
  bundlePlateId?: string | null;
  bundlePlateNumber?: string | null;
  bundlePlatePrice?: number | null;
  bundlePrice?: number | null;
  customsStatus?: 'free' | 'cleared';
  insurancePrices?: CarInsurancePriceRow[];
  insuranceOffers?: CarInsurancePriceRow[];
  inspectionPrices?: CarInspectionPriceRow[];
  inspectionOffers?: CarInspectionPriceRow[];
  warrantyPrices?: CarWarrantyPriceRow[];
  warrantyOffers?: CarWarrantyPriceRow[];
  engine?: string | null;
  bodyType?: string;
  warranty?: string | null;
  wheelSize?: string | null;
  downPayment?: number | null;
  financingMonths?: number | null;
  badge?: string | null;
  headline?: string | null;
  summary?: string | null;
  highlights?: string[];
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;
  seats?: number | null;
  videoUrl?: string | null;
  publicNotes?: string | null;
  internalNotes?: string | null;
  images?: Array<{ id: string; url: string; isCover: boolean; colorName?: string | null }>;
  variantGroupId?: string | null;
  colorVariants?: Array<{
    id: string;
    colorExterior: string | null;
    colorInterior: string | null;
    status: string;
    cover: string | null;
  }>;
  variantCount?: number;
  galleriesByColor?: Record<string, string[]>;
  interiorsByColor?: Record<string, string[]>;
  interiorGallery?: string[];
  defaultGallery?: string[];
  make?: { id: string; name: string } | string;
  model?: { id: string; name: string } | string;
  trim?: { id: string; name: string } | string | null;
  branch?: { id: string; name: string };
};

export type MakeOption = {
  id: string;
  name: string;
  logo?: string | null;
  models: Array<{ id: string; name: string }>;
};

export type BranchOption = {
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
  isActive?: boolean;
  /** معرض شريك باتفاقية — ليس فرعاً لقازان */
  isPartner?: boolean;
  carsCount?: number;
};

export type BranchPayload = {
  name: string;
  logoUrl?: string;
  address?: string;
  city?: string;
  locationLabel?: string;
  phone?: string;
  workingHours?: string;
  description?: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
  isActive?: boolean;
  isPartner?: boolean;
};

export function getBranchesAdmin() {
  return adminFetch<BranchOption[]>('/branches/admin');
}

export function createBranch(body: BranchPayload) {
  return adminFetch<BranchOption>('/branches', { method: 'POST', body: JSON.stringify(body) });
}

export function updateBranch(id: string, body: Partial<BranchPayload>) {
  return adminFetch<BranchOption>(`/branches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteBranch(id: string) {
  return adminFetch<{ ok?: boolean; deactivated?: boolean; id?: string }>(`/branches/${id}`, {
    method: 'DELETE',
  });
}

export type CreateCarPayload = CarExtras & {
  showroomService?: ShowroomService | null;
  branchId: string;
  makeId: string;
  modelId: string;
  trimId?: string;
  trimName?: string;
  year: number;
  vin?: string;
  plateNumber?: string;
  colorExterior?: string;
  colorInterior?: string;
  availableColors?: string[];
  interiorByExterior?: Record<string, string>;
  splitByColor?: boolean;
  bundleActive?: boolean;
  bundlePlateId?: string | null;
  bundlePlateNumber?: string | null;
  bundlePlatePrice?: number | null;
  bundlePrice?: number | null;
  customsStatus?: 'free' | 'cleared';
  insurancePrices?: Array<{
    companyId: string;
    price?: number;
    thirdPartyPrice?: number;
    comprehensivePrice?: number;
  }>;
  inspectionPrices?: Array<{ providerId: string; price: number }>;
  warrantyPrices?: Array<{ companyId: string; price: number }>;
  fuelType: string;
  transmission: string;
  engine?: string;
  mileage: number;
  zeroKm?: boolean;
  bodyType?: string;
  cashPrice: number;
  purchasePrice?: number;
  monthlyInstallment?: number;
  downPayment?: number;
  financingMonths?: number;
  warranty?: string;
  wheelSize?: string;
  badge?: string;
  headline?: string;
  summary?: string;
  highlights?: string[];
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;
  seats?: number;
  videoUrl?: string;
  publicNotes?: string;
  internalNotes?: string;
  publish?: boolean;
  images?: Array<{
    url: string;
    isCover?: boolean;
    sortOrder?: number;
    colorName?: string | null;
  }>;
};

export function getInsuranceCompanies(all = false) {
  return adminFetch<InsuranceCompany[]>(`/insurance/companies${all ? '?all=1' : ''}`);
}

export function createInsuranceCompany(body: Partial<InsuranceCompany> & { nameAr: string }) {
  return adminFetch<InsuranceCompany>('/insurance/companies', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateInsuranceCompany(id: string, body: Partial<InsuranceCompany>) {
  return adminFetch<InsuranceCompany>(`/insurance/companies/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteInsuranceCompany(id: string) {
  return adminFetch<{ ok: boolean }>(`/insurance/companies/${id}`, { method: 'DELETE' });
}

export function getInspectionProviders(all = false) {
  return adminFetch<InspectionProvider[]>(`/inspection/providers${all ? '?all=1' : ''}`);
}

export function createInspectionProvider(body: Partial<InspectionProvider> & { nameAr: string }) {
  return adminFetch<InspectionProvider>('/inspection/providers', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateInspectionProvider(id: string, body: Partial<InspectionProvider>) {
  return adminFetch<InspectionProvider>(`/inspection/providers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteInspectionProvider(id: string) {
  return adminFetch<{ ok: boolean }>(`/inspection/providers/${id}`, { method: 'DELETE' });
}

export function getFinancingBanksAdmin(all = true) {
  return adminFetch<FinancingBankPartner[]>(`/financing/partners${all ? '?all=1' : ''}`);
}

export function createFinancingBank(body: Partial<FinancingBankPartner> & { nameAr: string }) {
  return adminFetch<FinancingBankPartner>('/financing/partners', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateFinancingBank(id: string, body: Partial<FinancingBankPartner>) {
  return adminFetch<FinancingBankPartner>(`/financing/partners/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteFinancingBank(id: string) {
  return adminFetch<{ ok: boolean }>(`/financing/partners/${id}`, { method: 'DELETE' });
}

async function uploadPartnerLogo(path: string, file: File) {
  const form = new FormData();
  form.append('file', file);
  const res = await authFetch(`${API_URL}${path}`, { method: 'POST', body: form });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`فشل رفع الملف${text ? `: ${text}` : ''}`);
  }
  return res.json() as Promise<{ url: string }>;
}

export function uploadCarReport(file: File) {
  return uploadPartnerLogo('/cars/upload-report', file);
}

export function uploadBankLogo(file: File) {
  return uploadPartnerLogo('/financing/upload-logo', file);
}

export function uploadInsuranceLogo(file: File) {
  return uploadPartnerLogo('/insurance/upload-logo', file);
}

export function uploadInspectionLogo(file: File) {
  return uploadPartnerLogo('/inspection/upload-logo', file);
}

export function getWarrantyCompanies(all = false) {
  return adminFetch<WarrantyCompany[]>(`/warranty/companies${all ? '?all=1' : ''}`);
}

export function createWarrantyCompany(body: Partial<WarrantyCompany> & { nameAr: string }) {
  return adminFetch<WarrantyCompany>('/warranty/companies', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateWarrantyCompany(id: string, body: Partial<WarrantyCompany>) {
  return adminFetch<WarrantyCompany>(`/warranty/companies/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteWarrantyCompany(id: string) {
  return adminFetch<{ ok: boolean }>(`/warranty/companies/${id}`, { method: 'DELETE' });
}

export function uploadWarrantyLogo(file: File) {
  return uploadPartnerLogo('/warranty/upload-logo', file);
}

export function uploadBranchLogo(file: File) {
  return uploadPartnerLogo('/branches/upload-logo', file);
}

export function getDashboardStats() {
  return adminFetch<DashboardStats>('/dashboard/stats');
}

export function getCarsAdmin(params?: Record<string, string>) {
  const qs = new URLSearchParams({ forAdmin: '1', ...params });
  return adminFetch<{ data: CarListItem[]; meta: unknown }>(`/cars?${qs}`);
}

export type CatalogVisibility = {
  cars: boolean;
  plates: boolean;
  showrooms: boolean;
  financing: boolean;
  valuation: boolean;
  charging: boolean;
  wholesale: boolean;
  sell: boolean;
  homeInfo: boolean;
};

export function getCatalogVisibilityAdmin() {
  return adminFetch<CatalogVisibility>('/site-features/catalog/admin');
}

export function updateCatalogVisibilityAdmin(
  body: Partial<CatalogVisibility>,
) {
  return adminFetch<CatalogVisibility>('/site-features/catalog/admin', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type HomeValueItem = { title: string; desc: string; visible: boolean };

/** نصوص الرئيسية — النص الفارغ يعني النص الافتراضي في الموقع */
export type HomeContent = {
  heroTitle: string;
  valuesVisible: boolean;
  valuesEyebrow: string;
  valuesTitle: string;
  values: HomeValueItem[];
};

export async function getHomeContentAdmin() {
  const res = await fetch(`${API_URL}/site-features/home-content`, { cache: 'no-store' });
  if (!res.ok) throw new Error('تعذّر تحميل نصوص الرئيسية');
  return (await res.json()) as HomeContent;
}

export function updateHomeContentAdmin(body: HomeContent) {
  return adminFetch<HomeContent>('/site-features/home-content/admin', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

/** سيارة صورة الواجهة الرئيسية — null للاختيار التلقائي */
export function getHomeHeroAdmin() {
  return adminFetch<{ carId: string | null }>('/site-features/hero');
}

export function updateHomeHeroAdmin(carId: string | null) {
  return adminFetch<{ carId: string | null }>('/site-features/hero/admin', {
    method: 'PATCH',
    body: JSON.stringify({ carId }),
  });
}

export function getCarAdmin(id: string) {
  return adminFetch<CarDetail>(`/cars/admin/${id}`);
}

export function getMakes() {
  return adminFetch<MakeOption[]>('/cars/makes');
}

export function createMake(body: { name: string; logo?: string }) {
  return adminFetch<MakeOption>('/cars/makes', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateMake(id: string, body: { name?: string; logo?: string | null }) {
  return adminFetch<MakeOption>(`/cars/makes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteMake(id: string) {
  return adminFetch<{ ok: boolean }>(`/cars/makes/${id}`, { method: 'DELETE' });
}

export function uploadMakeLogo(file: File) {
  return uploadPartnerLogo('/cars/makes/upload-logo', file);
}

export function getTenantCurrent() {
  return adminFetch<{ id: string; name: string; branches: BranchOption[] }>('/tenants/current');
}

export function createCar(body: CreateCarPayload) {
  return adminFetch<CarDetail>('/cars', { method: 'POST', body: JSON.stringify(body) });
}

export type CarAiSuggestion = {
  trimName?: string;
  fuelType?: string;
  transmission?: string;
  bodyType?: string;
  engine?: string;
  wheelSize?: string;
  warranty?: string;
  seats?: number;
  badge?: string;
  headline?: string;
  summary?: string;
  highlights?: string[];
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;
  publicNotes?: string;
  source: 'oem' | 'openai' | 'none';
  oemSource?: string;
  confidence?: 'exact' | 'model' | 'partial';
};

export function aiAssistCar(body: {
  make: string;
  model: string;
  year: number;
  trimName?: string;
  fuelType?: string;
  bodyType?: string;
  engine?: string;
  colorExterior?: string;
  mileage?: number;
  cashPrice?: number;
}) {
  return adminFetch<CarAiSuggestion>('/cars/ai-assist', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateCar(id: string, body: Partial<CreateCarPayload>) {
  return adminFetch<CarDetail>(`/cars/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
}

export function updateCarStatus(id: string, status: string) {
  return adminFetch(`/cars/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteCar(id: string) {
  return adminFetch<{ ok: boolean; id: string }>(`/cars/${id}`, { method: 'DELETE' });
}

export async function uploadCarImages(
  files: FileList | File[],
  onProgress?: (done: number, total: number, phase: 'compress' | 'upload') => void,
  opts?: { skipCompress?: boolean },
) {
  const { uploadCarImagesFast } = await import('@/lib/image-upload');
  return uploadCarImagesFast(API_URL, files, { onProgress, skipCompress: opts?.skipCompress });
}

export function replaceCarImages(
  id: string,
  images: Array<{
    url: string;
    isCover?: boolean;
    sortOrder?: number;
    colorName?: string | null;
  }>,
) {
  return adminFetch<CarDetail>(`/cars/${id}/images`, {
    method: 'PATCH',
    body: JSON.stringify({ images }),
  });
}

/** رابط صالح للعرض — يرفض أسماء الملفات وحدها */
export function isUsableImageUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url) || url.startsWith('/uploads/') || url.startsWith('/ads/');
}

export function getLeadsKanban() {
  return adminFetch<Record<string, unknown[]>>('/leads/kanban');
}

export type ProspectLead = {
  id: string;
  stage: string;
  source?: string;
  interestLevel?: string;
  interestNote?: string | null;
  nextFollowupAt?: string | null;
  createdAt?: string;
  customer?: {
    id?: string;
    fullName?: string;
    phone?: string;
    notes?: string | null;
  };
  car?: {
    id?: string;
    year?: number;
    make?: { name?: string };
    model?: { name?: string };
    images?: Array<{ url?: string }>;
  } | null;
  interactions?: Array<{ summary?: string; occurredAt?: string; type?: string }>;
};

export function getLeads(params?: Record<string, string>) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return adminFetch<{ data: ProspectLead[]; meta: unknown }>(`/leads${qs}`);
}

export function getProspectLeads() {
  return getLeads({ prospects: '1', limit: '100' });
}

export function updateLead(
  id: string,
  body: {
    stage?: string;
    carId?: string;
    interestLevel?: string;
    interestNote?: string;
    nextFollowupAt?: string | null;
  },
) {
  return adminFetch(`/leads/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type CustomerListItem = {
  id: string;
  fullName?: string;
  phone?: string;
  email?: string | null;
};

export function getCustomers(page = 1) {
  return adminFetch<{ data: CustomerListItem[]; meta: unknown }>(`/customers?page=${page}`);
}

export function getCustomer(id: string) {
  return adminFetch<Record<string, unknown>>(`/customers/${id}`);
}

export function addInteraction(leadId: string, body: { type: string; summary: string; outcome?: string }) {
  return adminFetch(`/leads/${leadId}/interactions`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getFinancingRequests(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/financing/requests${qs}`);
}

export function getContracts() {
  return adminFetch<{ data: unknown[]; meta: unknown }>('/contracts');
}

export function getInstallments(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/installments${qs}`);
}

export function getCollectionsSummary() {
  return adminFetch<{ dueToday: number; overdue: number; collectedThisMonth: number }>('/collections/summary');
}

export function getWholesaleOrders() {
  return adminFetch<{ data: unknown[]; meta: unknown }>('/wholesale/orders');
}

export function getAppointments(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/appointments${qs}`);
}

export function createAppointment(body: {
  carId: string;
  customerId: string;
  branchId: string;
  scheduledAt: string;
  notes?: string;
}) {
  return adminFetch('/appointments', { method: 'POST', body: JSON.stringify(body) });
}

export function updateAppointmentStatus(id: string, status: string) {
  return adminFetch(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function getNewLeadsCount() {
  return adminFetch<{ count: number }>('/leads/new-count');
}

export function getNotifications() {
  return adminFetch<{ data: unknown[] }>('/notifications');
}

export function sendNotification(body: {
  channel: string;
  templateKey: string;
  eventType: string;
  customerId?: string;
  payload?: Record<string, unknown>;
}) {
  return adminFetch('/notifications/send', { method: 'POST', body: JSON.stringify(body) });
}

export function getReport(key: string) {
  return adminFetch<Record<string, unknown>>(`/reports/${key}`);
}

export function updateLeadStage(id: string, stage: string) {
  return adminFetch(`/leads/${id}/stage`, {
    method: 'PATCH',
    body: JSON.stringify({ stage }),
  });
}

export function approveFinancing(id: string, status: string, decisionNotes?: string) {
  return adminFetch(`/financing/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, decisionNotes }),
  });
}

export function recordPayment(body: {
  installmentId: string;
  contractId?: string;
  amount: number;
  method: string;
}) {
  return adminFetch('/installments/payments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function requestContractOtp(id: string) {
  return adminFetch(`/contracts/${id}/sign-otp`, { method: 'POST', body: '{}' });
}

export function signContract(id: string, otp: string) {
  return adminFetch(`/contracts/${id}/sign`, {
    method: 'POST',
    body: JSON.stringify({ otp }),
  });
}

export function createInstallmentPlan(contractId: string, months: number) {
  return adminFetch(`/contracts/${contractId}/installment-plan`, {
    method: 'POST',
    body: JSON.stringify({ months }),
  });
}

export function archiveContract(id: string) {
  return adminFetch(`/contracts/${id}/archive`, { method: 'POST', body: '{}' });
}

export function setup2fa() {
  return adminFetch<{ secret: string; otpauth: string }>('/auth/2fa/setup', { method: 'POST', body: '{}' });
}

export function enable2fa(totpCode: string) {
  return adminFetch('/auth/2fa/enable', { method: 'POST', body: JSON.stringify({ totpCode }) });
}

/** تسميات عربية للحالات */
export const CAR_STATUS_AR: Record<string, string> = {
  pending: 'بانتظار الموافقة',
  available: 'متاحة',
  reserved: 'محجوزة',
  sold: 'مباعة',
  maintenance: 'صيانة',
  hidden: 'مخفية',
};

export const FUEL_AR: Record<string, string> = {
  petrol: 'بنزين',
  diesel: 'ديزل',
  hybrid: 'هايبرد',
  electric: 'كهرباء',
};

export const TRANS_AR: Record<string, string> = {
  auto: 'أوتوماتيك',
  manual: 'عادي',
  cvt: 'CVT',
};

export const FINANCE_STATUS_AR: Record<string, string> = {
  draft: 'مسودة',
  submitted: 'مقدّم',
  under_review: 'قيد المراجعة',
  pre_approved: 'موافقة مبدئية',
  approved: 'موافَق',
  rejected: 'مرفوض',
  cancelled: 'ملغى',
};

export const APPT_STATUS_AR: Record<string, string> = {
  requested: 'طلب جديد',
  confirmed: 'مؤكّد',
  done: 'مكتمل',
  completed: 'مكتمل',
  cancelled: 'ملغى',
  no_show: 'لم يحضر',
};

export type ValuationGuide = {
  id: string;
  makeName: string;
  modelName: string;
  yearFrom: number;
  yearTo: number;
  marketPrice: number;
  currency: string;
  notes?: string | null;
  active: boolean;
};

export type ValuationRequestAdmin = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  makeName: string;
  modelName: string;
  trimName?: string | null;
  year: number;
  mileage: number;
  condition: string;
  colorExterior?: string | null;
  colorInterior?: string | null;
  fuelType?: string | null;
  transmission?: string | null;
  bodyType?: string | null;
  plateNumber?: string | null;
  vin?: string | null;
  city?: string | null;
  hasAccident?: boolean;
  keysCount?: number;
  exteriorImages?: string[];
  interiorImages?: string[];
  inspectionImages?: string[];
  notes?: string | null;
  estimateLow: number;
  estimateMid: number;
  estimateHigh: number;
  status: string;
  finalOffer?: number | null;
  adminNotes?: string | null;
  expiresAt: string;
  createdAt: string;
  tradeInCar?: { id: string; title: string; cashPrice: number } | null;
};

export function getValuationRequests(status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return adminFetch<{ data: ValuationRequestAdmin[]; meta: { total: number } }>(
    `/valuation/requests${qs}`,
  );
}

export function updateValuationRequest(
  id: string,
  body: {
    status?: string;
    finalOffer?: number;
    adminNotes?: string;
    inspectionImages?: string[];
  },
) {
  return adminFetch(`/valuation/requests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function uploadValuationPhotosAdmin(files: File[]) {
  const form = new FormData();
  for (const f of files) form.append('files', f);
  const res = await authFetch(`${API_URL}/valuation/upload`, {
    method: 'POST',
    body: form,
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
  return res.json() as Promise<{ files: Array<{ url: string }> }>;
}

export function getValuationGuides() {
  return adminFetch<ValuationGuide[]>('/valuation/guides');
}

export function createValuationGuide(body: {
  makeName: string;
  modelName: string;
  yearFrom: number;
  yearTo: number;
  marketPrice: number;
  notes?: string;
}) {
  return adminFetch<ValuationGuide>('/valuation/guides', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateValuationGuide(
  id: string,
  body: Partial<{
    makeName: string;
    modelName: string;
    yearFrom: number;
    yearTo: number;
    marketPrice: number;
    notes: string;
    active: boolean;
  }>,
) {
  return adminFetch<ValuationGuide>(`/valuation/guides/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteValuationGuide(id: string) {
  return adminFetch<{ ok: boolean }>(`/valuation/guides/${id}`, { method: 'DELETE' });
}

export function seedValuationGuides() {
  return adminFetch<{ seeded: number; message?: string }>('/valuation/guides/seed-defaults', {
    method: 'POST',
  });
}

export type AdminPremiumPlate = {
  id: string;
  number: string;
  code: string;
  digits: string;
  price: number;
  currency: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  discountAmount: number;
  isActive: boolean;
  isSold: boolean;
  noteAr?: string;
  noteEn?: string;
};

export function getPlatesAdmin() {
  return adminFetch<AdminPremiumPlate[]>('/plates/admin');
}

export function createPlateAdmin(body: {
  number: string;
  price: number;
  discountType?: 'percent' | 'fixed';
  discountValue?: number;
  isActive?: boolean;
  noteAr?: string;
  noteEn?: string;
}) {
  return adminFetch<AdminPremiumPlate>('/plates', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updatePlateAdmin(
  id: string,
  body: Partial<{
    price: number;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    isActive: boolean;
    isSold: boolean;
    noteAr: string;
    noteEn: string;
  }>,
) {
  return adminFetch<AdminPremiumPlate>(`/plates/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type SiteActionFeatures = {
  booking: boolean;
  catalogPdf: boolean;
  deposit: boolean;
  financing: boolean;
};

export function getSiteActionFeaturesAdmin() {
  return adminFetch<SiteActionFeatures>('/site-features/admin');
}

export function updateSiteActionFeaturesAdmin(
  body: Partial<SiteActionFeatures>,
) {
  return adminFetch<SiteActionFeatures>('/site-features/admin', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export type InboxLead = {
  id: string;
  stage: string;
  requestType: string | null;
  source: string;
  interestNote: string | null;
  expectedValue: string | number | null;
  nextFollowupAt: string | null;
  createdAt: string;
  customer: { id: string; fullName: string; phone: string | null; email: string | null; notes: string | null };
  car: {
    id: string;
    year: number;
    make: { name: string };
    model: { name: string };
    images: Array<{ url: string }>;
  } | null;
  assignee: { id: string; fullName: string } | null;
  interactions: Array<{ id: string; type: string; summary: string; occurredAt: string }>;
};

export type InboxStatus = 'new' | 'active' | 'closed' | 'all';

export type LeadsInbox = {
  data: InboxLead[];
  meta: { total: number; page: number; totalPages: number };
  types: Record<string, string>;
  counts: { byType: Record<string, number>; byStatus: Record<InboxStatus, number> };
};

export function getLeadsInbox(params: { type?: string; status?: InboxStatus; q?: string; page?: number }) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '') as Array<[string, string]>,
  );
  return adminFetch<LeadsInbox>(`/leads/inbox?${qs}`);
}
