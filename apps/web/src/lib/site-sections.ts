import type { CatalogVisibility, SiteSectionKey } from '@/lib/api';

/** كل مسار يتبع قسماً — إخفاء القسم يخفي روابطه ويغلق صفحاته */
const SECTION_PREFIXES: Array<[string, SiteSectionKey]> = [
  ['/inventory', 'cars'],
  ['/cars', 'cars'],
  ['/sold', 'cars'],
  ['/compare', 'cars'],
  ['/saved', 'cars'],
  ['/booking', 'cars'],
  ['/plates', 'plates'],
  ['/financing', 'financing'],
  ['/valuation', 'valuation'],
  ['/charging', 'charging'],
  ['/wholesale', 'wholesale'],
  ['/sell', 'sell'],
];

export function sectionForHref(href: string): SiteSectionKey | null {
  const path = href.split(/[?#]/)[0] ?? href;
  const hit = SECTION_PREFIXES.find(([p]) => path === p || path.startsWith(`${p}/`));
  return hit ? hit[1] : null;
}

export function isHrefVisible(href: string, visibility: CatalogVisibility) {
  const key = sectionForHref(href);
  return key ? visibility[key] : true;
}
