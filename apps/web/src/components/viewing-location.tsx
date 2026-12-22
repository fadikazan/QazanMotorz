import { MapPin } from 'lucide-react';
import { localizePlaceCopy } from '@/lib/localize-car-copy';

export type Branch = { name?: string; address?: string | null; mapUrl?: string | null; phone?: string | null } | null | undefined;

/** «معرض الحدائق للسيارات — عمان، وادي صقرة» */
export function viewingLocationLabel(branch: Branch, isEn: boolean): string | null {
  if (!branch?.name) return null;
  const name = localizePlaceCopy(branch.name, isEn);
  const address = localizePlaceCopy(branch.address ?? null, isEn);
  return address ? `${name} — ${address}` : name;
}

/** مكان المعاينة إن كان واحداً لكل السيارات التي لها فرع، وإلا null */
export function commonViewingLocation(
  cars: Array<{ branch?: Branch; showroomService?: string | null }>,
  isEn: boolean,
): { label: string; mapUrl: string | null } | null {
  // سيارة معرض شريك بين السيارات = أكثر من مكان
  if (cars.some((c) => c.showroomService)) return null;
  const labels = new Set(cars.map((c) => viewingLocationLabel(c.branch, isEn)).filter(Boolean));
  const [label] = labels;
  if (labels.size !== 1 || !label) return null;
  return { label, mapUrl: cars.find((c) => c.branch?.mapUrl)?.branch?.mapUrl ?? null };
}

export function ViewingLocationNote({ label, mapUrl, isEn }: { label: string; mapUrl: string | null; isEn: boolean }) {
  const text = (
    <>
      <MapPin className="h-4 w-4 shrink-0 text-accent" />
      <span>
        <span className="text-foreground/60">{isEn ? 'Viewing at: ' : 'مكان المعاينة: '}</span>
        <span className="font-semibold">{label}</span>
      </span>
    </>
  );
  const cls = 'inline-flex items-center gap-1.5 text-sm text-foreground';
  return mapUrl ? (
    <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={`${cls} hover:text-accent`}>
      {text}
    </a>
  ) : (
    <p className={cls}>{text}</p>
  );
}
