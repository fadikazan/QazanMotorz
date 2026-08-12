/** لوحة ألوان جاهزة للاختيار كبطاقات */
export type CarColorOption = {
  id: string;
  nameAr: string;
  nameEn: string;
  hex: string;
};

export const CAR_COLOR_OPTIONS: CarColorOption[] = [
  { id: 'white', nameAr: 'أبيض', nameEn: 'White', hex: '#f5f5f0' },
  { id: 'pearl-white', nameAr: 'أبيض لؤلؤي', nameEn: 'Pearl white', hex: '#f8f4e8' },
  { id: 'black', nameAr: 'أسود', nameEn: 'Black', hex: '#1a1a1a' },
  { id: 'metallic-black', nameAr: 'أسود معدني', nameEn: 'Metallic black', hex: '#111827' },
  { id: 'silver', nameAr: 'فضي', nameEn: 'Silver', hex: '#c0c4c8' },
  { id: 'grey', nameAr: 'رمادي', nameEn: 'Grey', hex: '#6b7280' },
  { id: 'metallic-grey', nameAr: 'رمادي معدني', nameEn: 'Metallic grey', hex: '#4b5563' },
  { id: 'blue', nameAr: 'أزرق', nameEn: 'Blue', hex: '#1e3a8a' },
  { id: 'metallic-blue', nameAr: 'أزرق معدني', nameEn: 'Metallic blue', hex: '#1d4ed8' },
  { id: 'teal', nameAr: 'سماوي', nameEn: 'Teal', hex: '#0f766e' },
  { id: 'red', nameAr: 'أحمر', nameEn: 'Red', hex: '#b91c1c' },
  { id: 'green', nameAr: 'أخضر', nameEn: 'Green', hex: '#2f5d3a' },
  { id: 'brown', nameAr: 'بني', nameEn: 'Brown', hex: '#78350f' },
  { id: 'beige', nameAr: 'بيج', nameEn: 'Beige', hex: '#d6c6a8' },
  { id: 'gold', nameAr: 'ذهبي', nameEn: 'Gold', hex: '#b45309' },
  { id: 'orange', nameAr: 'برتقالي', nameEn: 'Orange', hex: '#ea580c' },
  { id: 'yellow', nameAr: 'أصفر', nameEn: 'Yellow', hex: '#eab308' },
  { id: 'purple', nameAr: 'بنفسجي', nameEn: 'Purple', hex: '#6b21a8' },
  { id: 'copper', nameAr: 'نحاسي', nameEn: 'Copper', hex: '#9a3412' },
  { id: 'titanium', nameAr: 'تيتانيوم', nameEn: 'Titanium', hex: '#71717a' },
];

export function resolveColorHex(name: string): string {
  const n = name.trim().toLowerCase();
  const hit = CAR_COLOR_OPTIONS.find(
    (c) => c.nameAr.toLowerCase() === n || c.nameEn.toLowerCase() === n || c.id === n,
  );
  if (hit) return hit.hex;
  if (/أبيض|white|pearl/.test(n)) return '#f5f5f0';
  if (/أسود|اسود|black/.test(n)) return '#1a1a1a';
  if (/أحمر|احمر|red/.test(n)) return '#b91c1c';
  if (/أخضر|اخضر|green/.test(n)) return '#2f5d3a';
  if (/سماوي|teal/.test(n)) return '#0f766e';
  if (/أزرق|ازرق|blue/.test(n)) return '#1e3a8a';
  if (/فضي|silver/.test(n)) return '#c0c4c8';
  if (/رمادي|gray|grey/.test(n)) return '#6b7280';
  if (/بني|brown/.test(n)) return '#78350f';
  if (/ذهبي|gold/.test(n)) return '#b45309';
  if (/بيج|beige/.test(n)) return '#d6c6a8';
  if (/برتقالي|orange/.test(n)) return '#ea580c';
  if (/أصفر|اصفر|yellow/.test(n)) return '#eab308';
  if (/بنفسجي|purple/.test(n)) return '#6b21a8';
  return '#9ca3af';
}

export function isLightHex(hex: string): boolean {
  return /^#(f|e|d|[a-c][89a-f]|c[0-9a-f])/i.test(hex) || hex === '#f5f5f0' || hex === '#c0c4c8' || hex === '#d6c6a8' || hex === '#eab308';
}
