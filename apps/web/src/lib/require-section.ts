import { notFound } from 'next/navigation';
import { getCatalogVisibility, type SiteSectionKey } from '@/lib/api';

/** يغلق صفحات القسم المخفي من لوحة الإدارة */
export async function requireSection(key: SiteSectionKey) {
  const visibility = await getCatalogVisibility();
  if (!visibility[key]) notFound();
}
