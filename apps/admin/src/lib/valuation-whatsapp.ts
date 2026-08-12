import type { ValuationRequestAdmin } from '@/lib/api';

export type ValuationWaStatus =
  | 'new'
  | 'contacted'
  | 'inspection'
  | 'offered'
  | 'accepted'
  | 'declined'
  | 'expired';

export const WA_STATUS_BUTTONS: Array<{ key: ValuationWaStatus; label: string }> = [
  { key: 'new', label: 'استلام الطلب' },
  { key: 'contacted', label: 'تم التواصل' },
  { key: 'inspection', label: 'موعد فحص' },
  { key: 'offered', label: 'عرض السعر' },
  { key: 'accepted', label: 'قبول العرض' },
  { key: 'declined', label: 'رفض' },
  { key: 'expired', label: 'انتهاء الصلاحية' },
];

export function toWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('962')) return digits;
  if (digits.startsWith('0')) return `962${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith('7')) return `962${digits}`;
  return digits;
}

export function buildValuationWhatsAppText(
  r: ValuationRequestAdmin,
  status: ValuationWaStatus,
  offerAmount?: number,
): string {
  const car = `${r.makeName} ${r.modelName}${r.trimName ? ` ${r.trimName}` : ''} ${r.year}`;
  const amount = (offerAmount ?? r.finalOffer ?? r.estimateMid).toLocaleString('en-US');
  const estimate = `${r.estimateLow.toLocaleString('en-US')} – ${r.estimateHigh.toLocaleString('en-US')}`;
  const name = r.fullName;

  switch (status) {
    case 'new':
      return `مرحبا ${name}،\nتم استلام طلب تقييم سيارتك (${car}) بنجاح.\nالتقدير الأولي: ${estimate} د.ا\nسيراجع فريقنا الصور ويتواصل معك قريباً.\nقازان موتورز`;
    case 'contacted':
      return `مرحبا ${name}،\nتواصلنا بخصوص طلب تقييم (${car}).\nنرجو الرد على هذه الرسالة لتأكيد الموعد أو استكمال البيانات.\nقازان موتورز`;
    case 'inspection':
      return `مرحبا ${name}،\nنحتاج فحصاً ميدانياً لسيارتك (${car}) قبل تثبيت العرض النهائي.\nيرجى التنسيق معنا لموعد المعاينة في المعرض.\nقازان موتورز`;
    case 'offered':
      return `مرحبا ${name}،\nبعد مراجعة طلب تقييم سيارتك (${car})، عرض الاستبدال النهائي هو: ${amount} د.ا.\nالعرض مشروط بالمعاينة النهائية في المعرض.\nللموافقة أو الاستفسار رد على هذه الرسالة.\nقازان موتورز`;
    case 'accepted':
      return `مرحبا ${name}،\nتم تسجيل قبولك لعرض استبدال سيارتك (${car}) بقيمة ${amount} د.ا.\nسيتواصل معك فريقنا لاستكمال الإجراءات والتسليم.\nشكراً لثقتك — قازان موتورز`;
    case 'declined':
      return `مرحبا ${name}،\nبعد مراجعة طلب تقييم سيارتك (${car})، نعتذر عن تقديم عرض استبدال حالياً.\nيسعدنا خدمتك عبر مخزوننا أو إعادة التقييم لاحقاً.\nقازان موتورز`;
    case 'expired':
      return `مرحبا ${name}،\nانتهت صلاحية التقدير المبدئي لسيارتك (${car}).\nيمكنك إعادة تقديم الطلب من الموقع للحصول على تقييم محدّث.\nقازان موتورز`;
    default:
      return `مرحبا ${name}، بخصوص طلب تقييم (${car}) — قازان موتورز`;
  }
}

export function openValuationWhatsApp(
  r: ValuationRequestAdmin,
  status: ValuationWaStatus,
  offerAmount?: number,
) {
  const text = buildValuationWhatsAppText(r, status, offerAmount);
  const url = `https://wa.me/${toWhatsAppPhone(r.phone)}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
