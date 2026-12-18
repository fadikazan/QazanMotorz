import { requireSection } from '@/lib/require-section';

export default async function SectionLayout({ children }: { children: React.ReactNode }) {
  await requireSection('wholesale');
  return children;
}
