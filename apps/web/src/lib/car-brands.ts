/** ماركات للتصفح من الرئيسية + ترجمة أسماء الماركات */

export type CarBrand = {
  id: string;
  nameAr: string;
  nameEn: string;
  /** قيمة البحث في المخزون */
  make: string;
  logo: string;
  featured?: boolean;
};

/** ترجمة أسماء الماركات الشائعة (مفتاح إنجليزي بأحرف صغيرة) */
const MAKE_NAME_AR: Record<string, string> = {
  aion: 'أيون',
  alpina: 'ألبينا',
  audi: 'أودي',
  avatr: 'أفاتار',
  baic: 'بايك',
  'bestune': 'بستيون',
  bmw: 'بي إم دبليو',
  bugatti: 'بوغاتي',
  byd: 'بي واي دي',
  changan: 'شانجان',
  chevrolet: 'شيفروليه',
  citroen: 'سيتروين',
  'citroën': 'سيتروين',
  cupra: 'كوبرا',
  daihatsu: 'دايهاتسو',
  deepal: 'ديبال',
  dodge: 'دودج',
  dongfeng: 'دونغفنج',
  exeed: 'إكسيد',
  ferrari: 'فيراري',
  ford: 'فورد',
  forthing: 'فورثينج',
  foton: 'فوتون',
  gac: 'جي إيه سي',
  geely: 'جيلي',
  gmc: 'جي إم سي',
  'great wall': 'جريت وول',
  haval: 'هافال',
  honda: 'هوندا',
  hongqi: 'هونغتشي',
  hyundai: 'هيونداي',
  infiniti: 'إنفينيتي',
  jac: 'جاك',
  jaecoo: 'جايكو',
  jeep: 'جيب',
  jetour: 'جيتور',
  kaiyi: 'كايي',
  kia: 'كيا',
  'land rover': 'لاند روفر',
  leapmotor: 'ليب موتور',
  lexus: 'لكزس',
  'li auto': 'لي أوتو',
  lincoln: 'لينكولن',
  'lynk & co': 'لينك آند كو',
  mazda: 'مازدا',
  'mercedes-benz': 'مرسيدس-بنز',
  mercedes: 'مرسيدس',
  mg: 'إم جي',
  mini: 'ميني',
  mitsubishi: 'ميتسوبيشي',
  neta: 'نيتا',
  nissan: 'نيسان',
  nio: 'نيو',
  omoda: 'أومودا',
  peugeot: 'بيجو',
  polestar: 'بولستار',
  porsche: 'بورشه',
  ram: 'رام',
  rely: 'ريلي',
  'rolls-royce': 'رولز رويس',
  seat: 'سيات',
  seres: 'سيريس',
  skoda: 'سكودا',
  soueast: 'ساوث إيست',
  ssangyong: 'سانغ يونغ',
  subaru: 'سوبارو',
  suzuki: 'سوزوكي',
  tank: 'تانك',
  tesla: 'تسلا',
  toyota: 'تويوتا',
  volkswagen: 'فولكسفاغن',
  volvo: 'فولفو',
  voyah: 'فوياه',
  wuling: 'وولينج',
  xpeng: 'إكس بنج',
  zeekr: 'زيكر',
};

export const CAR_BRANDS: CarBrand[] = [
  { id: 'tesla', nameAr: 'تسلا', nameEn: 'Tesla', make: 'Tesla', logo: '/brands/tesla.svg', featured: true },
  { id: 'bmw', nameAr: 'بي إم دبليو', nameEn: 'BMW', make: 'BMW', logo: '/brands/bmw.svg', featured: true },
  { id: 'mercedes', nameAr: 'مرسيدس', nameEn: 'Mercedes-Benz', make: 'Mercedes-Benz', logo: '/brands/mercedes.svg', featured: true },
  { id: 'audi', nameAr: 'أودي', nameEn: 'Audi', make: 'Audi', logo: '/brands/audi.svg', featured: true },
  { id: 'porsche', nameAr: 'بورشه', nameEn: 'Porsche', make: 'Porsche', logo: '/brands/porsche.svg', featured: true },
  { id: 'hyundai', nameAr: 'هيونداي', nameEn: 'Hyundai', make: 'Hyundai', logo: '/brands/hyundai.svg', featured: true },
  { id: 'kia', nameAr: 'كيا', nameEn: 'Kia', make: 'Kia', logo: '/brands/kia.svg', featured: true },
  { id: 'byd', nameAr: 'بي واي دي', nameEn: 'BYD', make: 'BYD', logo: '/brands/byd.svg', featured: true },
  { id: 'nissan', nameAr: 'نيسان', nameEn: 'Nissan', make: 'Nissan', logo: '/brands/nissan.svg', featured: true },
  { id: 'ford', nameAr: 'فورد', nameEn: 'Ford', make: 'Ford', logo: '/brands/ford.svg', featured: true },
  { id: 'lamborghini', nameAr: 'لامبورغيني', nameEn: 'Lamborghini', make: 'Lamborghini', logo: '/brands/lamborghini.svg' },
  { id: 'volkswagen', nameAr: 'فولكسفاغن', nameEn: 'Volkswagen', make: 'Volkswagen', logo: '/brands/volkswagen.svg' },
];

/** اسم الماركة بحسب اللغة — القيمة الإنجليزية تبقى مفتاح الفلترة */
export function localizeMakeName(name: string, isEn: boolean): string {
  const raw = name.trim();
  if (!raw) return raw;
  if (isEn) return raw;
  const key = raw.toLowerCase();
  if (MAKE_NAME_AR[key]) return MAKE_NAME_AR[key]!;
  const fromCatalog = CAR_BRANDS.find(
    (b) => b.make.toLowerCase() === key || b.nameEn.toLowerCase() === key,
  );
  return fromCatalog?.nameAr ?? raw;
}

/** ترجمة الجزء الخاص بالماركة داخل عنوان السيارة */
export function localizeCarTitle(title: string, isEn: boolean): string {
  const raw = title.trim();
  if (!raw || isEn) return raw;
  const parts = raw.split(/\s+/);
  if (!parts.length) return raw;

  // جرّب مطابقة ماركة من كلمتين أولاً (مثل Mercedes-Benz أو Land Rover)
  const two = parts.slice(0, 2).join(' ');
  const twoAr = localizeMakeName(two, false);
  if (twoAr !== two) {
    return [twoAr, ...parts.slice(2)].join(' ');
  }

  const oneAr = localizeMakeName(parts[0]!, false);
  if (oneAr !== parts[0]) {
    return [oneAr, ...parts.slice(1)].join(' ');
  }
  return raw;
}

export function brandInventoryHref(make: string) {
  return `/inventory?make=${encodeURIComponent(make)}`;
}
