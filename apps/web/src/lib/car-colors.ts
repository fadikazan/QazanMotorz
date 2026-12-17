/** خريطة ألوان موحّدة لبطاقات الموقع وملف PDF */
export const COLOR_HEX_BY_NAME: Record<string, string> = {
  أبيض: '#f5f5f0',
  'أبيض لؤلؤي': '#f8f4e8',
  ابيض: '#f5f5f0',
  'ابيض لؤلؤي': '#f8f4e8',
  أسود: '#1a1a1a',
  'أسود معدني': '#111827',
  'أسود لامع': '#0a0a0a',
  اسود: '#1a1a1a',
  'اسود معدني': '#111827',
  فضي: '#c0c4c8',
  'رمادي فضّي': '#b8bcc0',
  'رمادي فضي': '#b8bcc0',
  رمادي: '#6b7280',
  'رمادي معدني': '#4b5563',
  أزرق: '#1e3a8a',
  'أزرق معدني': '#1d4ed8',
  'أزرق منتصف الليل': '#0f172a',
  ازرق: '#1e3a8a',
  'ازرق معدني': '#1d4ed8',
  سماوي: '#0f766e',
  أحمر: '#b91c1c',
  'أحمر كارمين': '#9f1239',
  احمر: '#b91c1c',
  أخضر: '#2f5d3a',
  'أخضر غابة': '#14532d',
  اخضر: '#2f5d3a',
  بني: '#78350f',
  بيج: '#d6c6a8',
  ذهبي: '#b45309',
  برتقالي: '#ea580c',
  أصفر: '#eab308',
  اصفر: '#eab308',
  بنفسجي: '#6b21a8',
  نحاسي: '#9a3412',
  تيتانيوم: '#71717a',
  white: '#f5f5f0',
  'pearl white': '#f8f4e8',
  black: '#1a1a1a',
  'metallic black': '#111827',
  'solid black': '#0a0a0a',
  silver: '#c0c4c8',
  grey: '#6b7280',
  gray: '#6b7280',
  'metallic grey': '#4b5563',
  'atlantis gray': '#6b7280',
  blue: '#1e3a8a',
  'metallic blue': '#1d4ed8',
  'midnight blue': '#0f172a',
  teal: '#0f766e',
  red: '#b91c1c',
  'carmine red': '#9f1239',
  green: '#2f5d3a',
  'iceberg green': '#14532d',
  brown: '#78350f',
  beige: '#d6c6a8',
  gold: '#b45309',
  orange: '#ea580c',
  yellow: '#eab308',
  purple: '#6b21a8',
  copper: '#9a3412',
  titanium: '#71717a',
};

export function resolveColorHex(name: string): string {
  const raw = name.trim();
  if (!raw) return '#9ca3af';
  const direct = COLOR_HEX_BY_NAME[raw] ?? COLOR_HEX_BY_NAME[raw.toLowerCase()];
  if (direct) return direct;

  const n = raw.toLowerCase();
  // الأطول أولاً حتى لا يُلتقط «أبيض» قبل «أبيض لؤلؤي»
  if (/أبيض\s*لؤلؤ|pearl\s*white|ابيض\s*لؤلؤ/.test(n)) return '#f8f4e8';
  if (/أسود\s*معدن|اسود\s*معدن|metallic\s*black/.test(n)) return '#111827';
  if (/أسود\s*لامع|solid\s*black/.test(n)) return '#0a0a0a';
  if (/رمادي\s*معدن|metallic\s*gr[ae]y/.test(n)) return '#4b5563';
  if (/أزرق\s*معدن|ازرق\s*معدن|metallic\s*blue/.test(n)) return '#1d4ed8';
  if (/أزرق\s*منتصف|midnight\s*blue|ازرق\s*منتصف/.test(n)) return '#0f172a';
  if (/أزرق\s*فاتح|ازرق\s*فاتح|light\s*blue/.test(n)) return '#8ecfd9';
  if (/أحمر\s*كارم|carmine/.test(n)) return '#9f1239';
  if (/أخضر\s*غاب|iceberg\s*green|اخضر\s*غاب/.test(n)) return '#14532d';
  if (/رمادي\s*فض|atlantis/.test(n)) return '#b8bcc0';
  if (/أبيض|ابيض|white|pearl|serenity/.test(n)) return '#f5f5f0';
  if (/أسود|اسود|black|obsidian/.test(n)) return '#1a1a1a';
  if (/أحمر|احمر|red/.test(n)) return '#b91c1c';
  if (/أخضر|اخضر|green/.test(n)) return '#2f5d3a';
  if (/سماوي|teal/.test(n)) return '#0f766e';
  if (/أزرق|ازرق|blue|surf|dusk|yacht|cloud/.test(n)) return '#1e3a8a';
  if (/فضي|silver/.test(n)) return '#c0c4c8';
  if (/رمادي|gray|grey|ضباب|قمري|فضائي|رقمي|storm|daytona/.test(n)) return '#6b7280';
  if (/بني|brown/.test(n)) return '#78350f';
  if (/بيج|beige/.test(n)) return '#d6c6a8';
  if (/ذهبي|gold/.test(n)) return '#b45309';
  if (/برتقالي|orange/.test(n)) return '#ea580c';
  if (/أصفر|اصفر|yellow/.test(n)) return '#eab308';
  if (/بنفسجي|purple/.test(n)) return '#6b21a8';
  if (/نحاسي|copper/.test(n)) return '#9a3412';
  if (/تيتانيوم|titanium/.test(n)) return '#71717a';
  return '#9ca3af';
}

export function isLightColorHex(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}
