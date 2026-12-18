/** ماركات للتصفح من الرئيسية — أسماء السيارات بالإنجليزي دائماً */

export type CarBrand = {
  id: string;
  nameEn: string;
  /** قيمة البحث في المخزون */
  make: string;
  logo: string;
  featured?: boolean;
};

export const CAR_BRANDS: CarBrand[] = [
  { id: 'tesla', nameEn: 'Tesla', make: 'Tesla', logo: '/brands/tesla.svg', featured: true },
  { id: 'bmw', nameEn: 'BMW', make: 'BMW', logo: '/brands/bmw.svg', featured: true },
  { id: 'mercedes', nameEn: 'Mercedes-Benz', make: 'Mercedes-Benz', logo: '/brands/mercedes.svg', featured: true },
  { id: 'audi', nameEn: 'Audi', make: 'Audi', logo: '/brands/audi.svg', featured: true },
  { id: 'porsche', nameEn: 'Porsche', make: 'Porsche', logo: '/brands/porsche.svg', featured: true },
  { id: 'hyundai', nameEn: 'Hyundai', make: 'Hyundai', logo: '/brands/hyundai.svg', featured: true },
  { id: 'kia', nameEn: 'Kia', make: 'Kia', logo: '/brands/kia.svg', featured: true },
  { id: 'byd', nameEn: 'BYD', make: 'BYD', logo: '/brands/byd.svg', featured: true },
  { id: 'nissan', nameEn: 'Nissan', make: 'Nissan', logo: '/brands/nissan.svg', featured: true },
  { id: 'ford', nameEn: 'Ford', make: 'Ford', logo: '/brands/ford.svg', featured: true },
  { id: 'lamborghini', nameEn: 'Lamborghini', make: 'Lamborghini', logo: '/brands/lamborghini.svg' },
  { id: 'volkswagen', nameEn: 'Volkswagen', make: 'Volkswagen', logo: '/brands/volkswagen.svg' },
];

export function brandInventoryHref(make: string) {
  return `/inventory?make=${encodeURIComponent(make)}`;
}
