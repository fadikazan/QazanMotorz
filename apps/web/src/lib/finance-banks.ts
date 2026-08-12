/** شركاء التمويل الإسلامي (حلال) + قواعد تقدير الأقساط للواجهة */

export type FinanceBankTheme = 'safwa' | 'islamic' | 'arab';

export type FinanceOfferVariant = {
  id: string;
  labelAr: string;
  labelEn: string;
  /** نسبة مرابحة/ربح سنوية تقديرية */
  rateAnnual: number;
  /** نسبة الدفعة الأولى من سعر السيارة (0–1) */
  downPaymentPct: number;
  /** أقصى مدة بالسنوات لهذا الخيار */
  maxYears: number;
};

export type FinanceBank = {
  id: string;
  nameAr: string;
  nameEn: string;
  /** صيغة المخاطبة في عرض السعر */
  formalNameAr: string;
  logo: string;
  theme: FinanceBankTheme;
  /** تمويل متوافق مع الشريعة */
  isHalal: true;
  productAr: string;
  productEn: string;
  website: string;
  /** نسبة معروضة كنص تسويقي */
  rateFromLabelAr: string;
  rateFromLabelEn: string;
  variants: FinanceOfferVariant[];
};

/** بنوك إسلامية فقط — معاملاتنا تركز على التمويل الحلال */
export const FINANCE_BANKS: FinanceBank[] = [
  {
    id: 'jordan-islamic',
    nameAr: 'البنك الإسلامي الأردني',
    nameEn: 'Jordan Islamic Bank',
    formalNameAr: 'البنك الإسلامي الأردني',
    logo: '/brand/banks/jordan-islamic.png',
    theme: 'islamic',
    isHalal: true,
    productAr: 'مرابحة إسلامية',
    productEn: 'Islamic Murabaha',
    website: 'https://www.jordanislamicbank.com/ar',
    rateFromLabelAr: 'ابتداءً من 4.9%',
    rateFromLabelEn: 'From 4.9%',
    variants: [
      {
        id: 'murabaha',
        labelAr: 'مرابحة',
        labelEn: 'Murabaha',
        rateAnnual: 0.049,
        downPaymentPct: 0.2,
        maxYears: 7,
      },
    ],
  },
  {
    id: 'safwa',
    nameAr: 'بنك صفوة الإسلامي',
    nameEn: 'Safwa Islamic Bank',
    formalNameAr: 'بنك صفوة الإسلامي',
    logo: '/brand/banks/safwa.png',
    theme: 'safwa',
    isHalal: true,
    productAr: 'مرابحة إسلامية',
    productEn: 'Islamic Murabaha',
    website: 'https://www.safwabank.com/ar/',
    rateFromLabelAr: 'ابتداءً من 4.5%',
    rateFromLabelEn: 'From 4.5%',
    variants: [
      {
        id: 'murabaha',
        labelAr: 'مرابحة',
        labelEn: 'Murabaha',
        rateAnnual: 0.045,
        downPaymentPct: 0.2,
        maxYears: 7,
      },
    ],
  },
  {
    id: 'arab-islamic',
    nameAr: 'البنك العربي الإسلامي الدولي',
    nameEn: 'Islamic International Arab Bank',
    formalNameAr: 'البنك العربي الإسلامي الدولي',
    logo: '/brand/banks/arab-islamic.png',
    theme: 'arab',
    isHalal: true,
    productAr: 'تمويل إسلامي',
    productEn: 'Islamic financing',
    website: 'https://iiabank.com.jo/',
    rateFromLabelAr: 'ابتداءً من 5%',
    rateFromLabelEn: 'From 5%',
    variants: [
      {
        id: 'murabaha',
        labelAr: 'مرابحة',
        labelEn: 'Murabaha',
        rateAnnual: 0.05,
        downPaymentPct: 0.2,
        maxYears: 7,
      },
    ],
  },
];

export const DEFAULT_FINANCE_BANK_IDS = FINANCE_BANKS.map((b) => b.id);

export function getFinanceBank(id: string): FinanceBank | undefined {
  return FINANCE_BANKS.find((b) => b.id === id);
}

/** ثيم ألوان البنك من الـ slug / الاسم */
export function resolveFinanceBankTheme(
  slug?: string | null,
  nameAr?: string | null,
  nameEn?: string | null,
): FinanceBankTheme {
  const known = FINANCE_BANKS.find(
    (b) =>
      b.id === slug ||
      b.nameAr === nameAr ||
      b.nameEn === nameEn ||
      (slug && b.id.includes(slug)) ||
      (slug && slug.includes(b.id)),
  );
  if (known) return known.theme;

  const s = `${slug ?? ''} ${nameAr ?? ''} ${nameEn ?? ''}`.toLowerCase();
  if (s.includes('safwa') || s.includes('صفوة')) return 'safwa';
  if (
    s.includes('arab-islamic') ||
    s.includes('iiab') ||
    s.includes('عربي إسلامي') ||
    s.includes('العربي الإسلامي') ||
    (s.includes('arab') && s.includes('islam')) ||
    (s.includes('عربي') && s.includes('إسلام'))
  ) {
    return 'arab';
  }
  return 'islamic';
}

/** تحويل شريك تمويل من الـ API إلى شكل العرض في الموقع */
export function mapPartnerToFinanceBank(p: {
  id: string;
  slug?: string | null;
  name?: string;
  nameAr?: string | null;
  nameEn?: string | null;
  logoUrl?: string | null;
  website?: string | null;
  productAr?: string | null;
  productEn?: string | null;
  formalNameAr?: string | null;
  rateFromLabelAr?: string | null;
  rateFromLabelEn?: string | null;
  minDownPaymentPct?: number;
  profitRate?: number | null;
}): FinanceBank {
  const rate = p.profitRate != null && p.profitRate > 0 ? Number(p.profitRate) : 0.049;
  const downPct =
    p.minDownPaymentPct != null ? Math.min(0.9, Math.max(0.05, Number(p.minDownPaymentPct) / 100)) : 0.2;
  const nameAr = p.nameAr || p.name || 'بنك إسلامي';
  const rateLabel = `${Math.round(rate * 1000) / 10}%`;
  const slug = p.slug || p.id;
  const known = FINANCE_BANKS.find((b) => b.id === slug);
  return {
    id: slug,
    nameAr,
    nameEn: p.nameEn || nameAr,
    formalNameAr: p.formalNameAr || nameAr,
    logo: p.logoUrl || known?.logo || '/brand/banks/jordan-islamic.png',
    theme: resolveFinanceBankTheme(slug, nameAr, p.nameEn),
    isHalal: true,
    productAr: p.productAr || 'مرابحة إسلامية',
    productEn: p.productEn || 'Islamic Murabaha',
    website: p.website || '#',
    rateFromLabelAr: p.rateFromLabelAr || `ابتداءً من ${rateLabel}`,
    rateFromLabelEn: p.rateFromLabelEn || `From ${rateLabel}`,
    variants: [
      {
        id: 'murabaha',
        labelAr: 'مرابحة',
        labelEn: 'Murabaha',
        rateAnnual: rate,
        downPaymentPct: downPct,
        maxYears: 7,
      },
    ],
  };
}

/** قسط شهري بنسبة مئوية سنوية فقط (مرابحة تقديرية — بدون فائدة مركّبة أو رسوم) */
export function calcMonthlyInstallment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  if (annualRate <= 0) return Math.round(principal / months);
  const years = months / 12;
  const profit = principal * annualRate * years;
  return Math.round((principal + profit) / months);
}

export type ComputedVariantOffer = {
  variant: FinanceOfferVariant;
  years: number;
  months: number;
  downPayment: number;
  financed: number;
  monthly: number;
  ratePct: number;
};

export function computeBankOffers(
  bank: FinanceBank,
  carPrice: number,
  requestedYears: number,
): ComputedVariantOffer[] {
  return bank.variants.map((variant) => {
    const years = Math.min(Math.max(1, requestedYears), variant.maxYears);
    const months = years * 12;
    const downPayment = Math.round(carPrice * variant.downPaymentPct);
    const financed = Math.max(0, carPrice - downPayment);
    const monthly = calcMonthlyInstallment(financed, variant.rateAnnual, months);
    return {
      variant,
      years,
      months,
      downPayment,
      financed,
      monthly,
      ratePct: Math.round(variant.rateAnnual * 1000) / 10,
    };
  });
}

export const FINANCE_YEARS_MIN = 1;
export const FINANCE_YEARS_MAX = 7;

export type FinanceApplicationStatus = 'pending' | 'approved' | 'rejected';

export type FinanceApplication = {
  id: string;
  createdAt: string;
  status: FinanceApplicationStatus;
  carId: string;
  carSlug: string;
  carTitle: string;
  carPrice: number;
  currency: string;
  years: number;
  bankIds: string[];
  preferredBankId?: string;
  fullName: string;
  phone: string;
  email?: string;
  nationalId?: string;
  city?: string;
  employer?: string;
  jobTitle?: string;
  employmentType?: string;
  monthlyIncome: number;
  otherIncome?: number;
  monthlyObligations?: number;
  yearsOfService?: number;
  salaryTransfer: boolean;
  notes?: string;
  offersSnapshot: Array<{
    bankId: string;
    bankNameAr: string;
    variants: Array<{
      labelAr: string;
      years: number;
      downPayment: number;
      monthly: number;
      ratePct: number;
    }>;
  }>;
};

const STORAGE_KEY = 'qazan-finance-applications';

export function loadFinanceApplications(): FinanceApplication[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FinanceApplication[];
  } catch {
    return [];
  }
}

export function saveFinanceApplication(app: FinanceApplication): void {
  const list = loadFinanceApplications();
  list.unshift(app);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
}

export function getFinanceApplication(id: string): FinanceApplication | undefined {
  return loadFinanceApplications().find((a) => a.id === id);
}

export function updateFinanceApplicationStatus(
  id: string,
  status: FinanceApplicationStatus,
): FinanceApplication | undefined {
  const list = loadFinanceApplications();
  const idx = list.findIndex((a) => a.id === id);
  if (idx < 0) return undefined;
  const current = list[idx];
  if (!current) return undefined;
  const updated: FinanceApplication = { ...current, status };
  list[idx] = updated;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return updated;
}

export function makeApplicationId(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `QF-${stamp}-${rand}`;
}
