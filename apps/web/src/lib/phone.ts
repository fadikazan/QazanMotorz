// نفس القاعدة في apps/api/src/common/phone.ts — عدّلهما معاً
const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

export function normalizePhone(value: string): string {
  return value.replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) % 16)).replace(/[\s\-().]/g, '');
}

/** موبايل أردني 07XXXXXXXX (أو +9627…) أو رقم دولي صحيح بصيغة +/00 */
export function isValidPhone(raw: string): boolean {
  const value = normalizePhone(raw);
  if (/^07[789]\d{7}$/.test(value)) return true;
  const intl = value.match(/^(?:\+|00)([1-9]\d{7,14})$/);
  if (!intl) return false;
  const digits = intl[1]!;
  return digits.startsWith('962') ? /^9627[789]\d{7}$/.test(digits) : true;
}

export function phoneErrorMessage(isEn: boolean): string {
  return isEn
    ? 'Enter a valid mobile number: 07XXXXXXXX or international (+…).'
    : 'أدخل رقم موبايل صحيح: 07XXXXXXXX أو رقم دولي يبدأ بـ +';
}
