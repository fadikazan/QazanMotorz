/** ثيمات هوية الشركاء (تأمين / فحص / كفالة) لبطاقات العرض */

export type PartnerBrandThemeId =
  | 'islamic-insurance'
  | 'first-takaful'
  | 'jordan-takaful'
  | 'autoscore'
  | 'alsharif'
  | 'autohub'
  | 'default-emerald'
  | 'default-sky'
  | 'default-orange';

export type PartnerBrandTheme = {
  id: PartnerBrandThemeId;
  card: string;
  accent: string;
  muted: string;
  panel: string;
  watermarkPattern: string;
};

const themes: Record<PartnerBrandThemeId, PartnerBrandTheme> = {
  'islamic-insurance': {
    id: 'islamic-insurance',
    card: 'bg-gradient-to-br from-[#0B3D2E] via-[#0E4A38] to-[#062A1F] text-white border-[#C9A227]/45',
    accent: 'text-[#E8C96A]',
    muted: 'text-white/70',
    panel: 'border border-[#C9A227]/25 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.2)_0_1.5px,transparent_2px),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.08)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
  'first-takaful': {
    id: 'first-takaful',
    card: 'bg-gradient-to-br from-[#12355B] via-[#0F2C4A] to-[#081A2E] text-white border-[#3DBE9A]/45',
    accent: 'text-[#5EEAD4]',
    muted: 'text-white/70',
    panel: 'border border-[#3DBE9A]/25 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_25%_25%,rgba(61,190,154,0.2)_0_1.5px,transparent_2px),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.08)_0_1.5px,transparent_2px)] bg-[length:24px_24px]',
  },
  'jordan-takaful': {
    id: 'jordan-takaful',
    card: 'bg-gradient-to-br from-[#0D4F4A] via-[#0A3D3A] to-[#062826] text-white border-teal-300/35',
    accent: 'text-teal-200',
    muted: 'text-white/70',
    panel: 'border border-teal-300/25 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_20%_30%,rgba(94,234,212,0.16)_0_1.5px,transparent_2px),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.07)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
  autoscore: {
    id: 'autoscore',
    card: 'bg-gradient-to-br from-[#1A0505] via-[#2A0A0A] to-[#0F172A] text-white border-red-500/45',
    accent: 'text-red-400',
    muted: 'text-white/70',
    panel: 'border border-red-500/25 bg-black/25',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_30%_30%,rgba(239,68,68,0.22)_0_1.5px,transparent_2px),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.06)_0_1.5px,transparent_2px)] bg-[length:20px_20px]',
  },
  alsharif: {
    id: 'alsharif',
    card: 'bg-gradient-to-br from-[#1C1917] via-[#2B333F] to-[#121417] text-white border-orange-500/45',
    accent: 'text-orange-300',
    muted: 'text-white/70',
    panel: 'border border-orange-400/25 bg-black/25',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_25%_25%,rgba(249,115,22,0.2)_0_1.5px,transparent_2px),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.06)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
  autohub: {
    id: 'autohub',
    card: 'bg-gradient-to-br from-[#1A0508] via-[#2A0A10] to-[#0C0C0C] text-white border-[#E20613]/50',
    accent: 'text-red-400',
    muted: 'text-white/70',
    panel: 'border border-[#E20613]/30 bg-black/25',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_30%_30%,rgba(226,6,19,0.22)_0_1.5px,transparent_2px),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.06)_0_1.5px,transparent_2px)] bg-[length:20px_20px]',
  },
  'default-emerald': {
    id: 'default-emerald',
    card: 'bg-gradient-to-br from-[#0B3D2E] via-[#0E4A38] to-[#062A1F] text-white border-emerald-400/35',
    accent: 'text-emerald-200',
    muted: 'text-white/70',
    panel: 'border border-emerald-400/20 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_20%_20%,rgba(52,211,153,0.16)_0_1.5px,transparent_2px),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.07)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
  'default-sky': {
    id: 'default-sky',
    card: 'bg-gradient-to-br from-[#0F172A] via-[#0C4A6E] to-[#082F49] text-white border-sky-400/35',
    accent: 'text-sky-300',
    muted: 'text-white/70',
    panel: 'border border-sky-400/20 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_25%_25%,rgba(56,189,248,0.18)_0_1.5px,transparent_2px),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.07)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
  'default-orange': {
    id: 'default-orange',
    card: 'bg-gradient-to-br from-[#1C1917] via-[#431407] to-[#1C0A05] text-white border-orange-400/35',
    accent: 'text-orange-300',
    muted: 'text-white/70',
    panel: 'border border-orange-400/20 bg-black/20',
    watermarkPattern:
      'bg-[radial-gradient(circle_at_25%_25%,rgba(251,146,60,0.18)_0_1.5px,transparent_2px),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.06)_0_1.5px,transparent_2px)] bg-[length:22px_22px]',
  },
};

export function resolvePartnerBrandTheme(
  slug: string | null | undefined,
  nameAr?: string | null,
  nameEn?: string | null,
  fallback: PartnerBrandThemeId = 'default-emerald',
): PartnerBrandTheme {
  const s = `${slug ?? ''} ${nameAr ?? ''} ${nameEn ?? ''}`.toLowerCase();

  if (
    s.includes('islamic-insurance') ||
    s.includes('islamic_insurance') ||
    s.includes('الإسلامية للتأمين') ||
    s.includes('التأمين الإسلامية') ||
    (s.includes('islamic') && s.includes('insurance'))
  ) {
    return themes['islamic-insurance'];
  }
  if (
    s.includes('first-takaful') ||
    s.includes('first_takaful') ||
    s.includes('الأولى') ||
    s.includes('first takaful') ||
    (s.includes('first') && s.includes('takaful'))
  ) {
    return themes['first-takaful'];
  }
  if (s.includes('jordan-takaful') || s.includes('التكافل الأردنية') || s.includes('jordan takaful')) {
    return themes['jordan-takaful'];
  }
  if (s.includes('autoscore') || s.includes('أوتوسكور') || s.includes('auto score')) {
    return themes.autoscore;
  }
  if (s.includes('alsharif') || s.includes('al-sharif') || s.includes('الشريف') || s.includes('shareef')) {
    return themes.alsharif;
  }
  if (s.includes('autohub') || s.includes('auto-hub') || s.includes('أوتو هب') || s.includes('auto hub')) {
    return themes.autohub;
  }

  return themes[fallback];
}
