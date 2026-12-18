/** مقطع فيه رقم + دفعة/قسط — الأقساط تُحسب من الحاسبة فقط، لا تُكتب يدوياً في الوصف */
const INSTALLMENT_CLAIM =
  /(?=.*\d)(?=.*(قسط|دفعة|أقساط|شهري|monthly|installment|down payment|\bdown\b|per month|\/\s*mo\b))/i;

export function isInstallmentClaim(text: string): boolean {
  return INSTALLMENT_CLAIM.test(text);
}

/** يحذف مقاطع الأقساط من نص مفصول بـ «—» أو «·» أو «،» */
export function stripInstallmentClaims(text: string | undefined): string | undefined {
  if (!text) return text;
  const kept = text
    .split(/\s+[—·|]\s+/)
    .map((p) => p.trim())
    .filter((p) => p && !isInstallmentClaim(p));
  return kept.join(' — ') || undefined;
}
