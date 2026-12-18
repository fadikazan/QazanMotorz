import { Link } from '@/i18n/navigation';
import type { CatalogVisibility } from '@/lib/api';
import { isHrefVisible } from '@/lib/site-sections';
import { Car, Hash, Truck, Zap } from 'lucide-react';

const cats = [
  { href: '/inventory', ar: 'سيارات', en: 'Cars', Icon: Car },
  { href: '/inventory?body=pickup', ar: 'بيك أب', en: 'Pickups', Icon: Truck },
  { href: '/inventory?fuel=electric', ar: 'كهرباء', en: 'Electric', Icon: Zap },
  { href: '/plates', ar: 'أرقام مميزة', en: 'Premium plates', Icon: Hash },
] as const;

export function QuickCategories({ isEn, catalog }: { isEn: boolean; catalog: CatalogVisibility }) {
  const visible = cats.filter((c) => isHrefVisible(c.href, catalog));
  if (!visible.length) return null;
  return (
    <nav className="mt-6 grid w-full max-w-3xl grid-cols-4 gap-2 sm:gap-3" aria-label={isEn ? 'Quick sections' : 'أقسام سريعة'}>
      {visible.map(({ href, ar, en, Icon }) => (
        <Link
          key={href}
          href={href}
          className="glass-shade flex flex-col items-center gap-1.5 rounded-2xl border border-accent/25 px-2 py-3 text-xs font-bold text-foreground transition hover:border-accent sm:text-sm"
        >
          <Icon className="h-5 w-5 text-accent" />
          {isEn ? en : ar}
        </Link>
      ))}
    </nav>
  );
}
