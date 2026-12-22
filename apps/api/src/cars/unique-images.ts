/**
 * صورة واحدة لكل رابط ولون. الصف المكرر يجعل السهم في معرض السيارة لا يغيّر الصورة.
 * الرابط نفسه بلونين مختلفين ليس تكراراً.
 */
export function uniqueImages<T extends { url: string; isCover?: boolean; colorName?: string | null }>(
  images: T[],
): T[] {
  const seen = new Map<string, T>();
  for (const img of images) {
    const key = `${img.url}|${img.colorName?.trim() ?? ''}`;
    const first = seen.get(key);
    if (!first) seen.set(key, img);
    else if (img.isCover && !first.isCover) seen.set(key, { ...first, isCover: true });
  }
  return [...seen.values()];
}
