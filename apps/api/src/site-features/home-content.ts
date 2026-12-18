export const HOME_CONTENT_KEY = 'home_content';
export const HOME_VALUE_COUNT = 4;

export type HomeValueItem = { title: string; desc: string; visible: boolean };

/** نصوص الرئيسية العربية — النص الفارغ يعني النص الافتراضي في الموقع */
export type HomeContent = {
  heroTitle: string;
  valuesVisible: boolean;
  valuesEyebrow: string;
  valuesTitle: string;
  values: HomeValueItem[];
};

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function normalizeHomeContent(raw: unknown): HomeContent {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(src.values) ? src.values : [];
  return {
    heroTitle: text(src.heroTitle, 160),
    valuesVisible: src.valuesVisible !== false,
    valuesEyebrow: text(src.valuesEyebrow, 60),
    valuesTitle: text(src.valuesTitle, 120),
    values: Array.from({ length: HOME_VALUE_COUNT }, (_, i) => {
      const item = list[i] && typeof list[i] === 'object' ? (list[i] as Record<string, unknown>) : {};
      return { title: text(item.title, 80), desc: text(item.desc, 300), visible: item.visible !== false };
    }),
  };
}
