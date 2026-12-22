import { isValidPhone, normalizePhone } from '@/lib/phone';

/** free = إعلان مجاني والتواصل مع المعرض | pro = قازان تتابع | null = سيارة قازان */
export type ShowroomService = 'free' | 'pro' | null;

export type ShowroomContact = {
  name: string;
  phone: string;
  callHref: string;
  /** null للهاتف الأرضي */
  waNumber: string | null;
};

export function parseShowroomService(value: unknown): ShowroomService {
  return value === 'free' || value === 'pro' ? value : null;
}

/** جهة التواصل حين يكون الإعلان مجانياً لمعرض شريك، وإلا null (التواصل مع قازان) */
export function showroomContact(car: {
  showroomService?: string | null;
  branch?: { name?: string; phone?: string | null } | null;
}): ShowroomContact | null {
  const phone = car.branch?.phone?.trim();
  if (car.showroomService !== 'free' || !phone) return null;
  const normalized = normalizePhone(phone);
  return {
    name: car.branch?.name ?? '',
    phone,
    callHref: `tel:${normalized}`,
    waNumber: isValidPhone(normalized)
      ? normalized.replace(/^07/, '9627').replace(/^(\+|00)/, '')
      : null,
  };
}
