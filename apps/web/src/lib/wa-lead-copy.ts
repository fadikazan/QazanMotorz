export type WaLeadCopy = {
  fabLabel: string;
  badge: string;
  title: string;
  welcome: string;
  subtitle: string;
  interestNote: string;
  interestWithCar: (carTitle: string) => string;
  name: string;
  namePlaceholder: string;
  country: string;
  phone: string;
  phonePlaceholder: string;
  submit: string;
  sending: string;
  later: string;
  close: string;
  errorName: string;
  errorPhone: string;
  errorSave: string;
  preview: string;
};

const ar: WaLeadCopy = {
  fabLabel: 'تواصل واتساب 24/7',
  badge: 'وكيل واتساب · متاح 24/7',
  title: 'أهلاً بك في قازان موتورز',
  welcome: 'يسعدنا اهتمامك — نحن هنا لمساعدتك باختيار السيارة المناسبة.',
  subtitle: 'اترك اسمك ورقم واتسابك وسنتواصل معك فوراً باهتمام ومتابعة شخصية.',
  interestNote: 'سيتم تسجيلك كزبون محتمل لمتابعة طلبك باهتمام.',
  interestWithCar: (carTitle) =>
    `لاحظنا اهتمامك بـ «${carTitle}» — سنساعدك بالتفاصيل والعرض المناسب.`,
  name: 'الاسم الكامل',
  namePlaceholder: 'مثال: أحمد محمد',
  country: 'رمز الدولة',
  phone: 'رقم واتساب',
  phonePlaceholder: 'رقم الجوال بدون صفر البداية',
  submit: 'ابدأ المحادثة على واتساب',
  sending: 'جاري التسجيل…',
  later: 'لاحقاً',
  close: 'إغلاق',
  errorName: 'أدخل اسماً صحيحاً',
  errorPhone: 'أدخل رقم هاتف صحيحاً',
  errorSave: 'تعذّر الحفظ في النظام، لكن واتساب سيُفتح للمتابعة',
  preview: 'رقم واتسابك',
};

const en: WaLeadCopy = {
  fabLabel: 'WhatsApp 24/7',
  badge: 'WhatsApp agent · Available 24/7',
  title: 'Welcome to Qazan Motors',
  welcome: 'We’re glad you’re here — our team is ready to help you find the right car.',
  subtitle: 'Share your name and WhatsApp number and we’ll reach out with personal care right away.',
  interestNote: 'You’ll be saved as a prospective customer so we can follow up with care.',
  interestWithCar: (carTitle) =>
    `We noticed your interest in “${carTitle}” — we’ll help with details and the best offer.`,
  name: 'Full name',
  namePlaceholder: 'e.g. Ahmad Mohammad',
  country: 'Country code',
  phone: 'WhatsApp number',
  phonePlaceholder: 'Mobile without leading zero',
  submit: 'Start WhatsApp chat',
  sending: 'Saving…',
  later: 'Later',
  close: 'Close',
  errorName: 'Please enter a valid name',
  errorPhone: 'Please enter a valid phone number',
  errorSave: 'Could not save in the system, but WhatsApp will still open',
  preview: 'Your WhatsApp',
};

export function getWaLeadCopy(locale: string): WaLeadCopy {
  return locale === 'en' ? en : ar;
}
