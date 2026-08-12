type Props = {
  src: string;
  alt: string;
  size?: 'md' | 'lg';
  ring?: 'sky' | 'emerald' | 'orange' | 'story';
};

const rings: Record<NonNullable<Props['ring']>, string> = {
  sky: 'conic-gradient(from 200deg, #38bdf8, #0ea5e9, #0284c7, #7dd3fc, #38bdf8)',
  emerald: 'conic-gradient(from 200deg, #34d399, #10b981, #059669, #6ee7b7, #34d399)',
  orange: 'conic-gradient(from 200deg, #fb923c, #f97316, #ea580c, #fdba74, #fb923c)',
  story:
    'conic-gradient(from 210deg, #f9a825, #e1306c, #c13584, #833ab4, #5851db, #405de6, #f9a825)',
};

/** لوقو دائري بأسلوب الستوري — بدون خلفية بيضاء مستطيلة */
export function PartnerStoryLogo({ src, alt, size = 'md', ring = 'story' }: Props) {
  const dim = size === 'lg' ? 'h-16 w-16' : 'h-14 w-14';
  const inner = size === 'lg' ? 'h-[3.65rem] w-[3.65rem]' : 'h-[3.15rem] w-[3.15rem]';

  return (
    <div
      className={`shrink-0 rounded-full p-[2.5px] ${dim}`}
      style={{ background: rings[ring] }}
      title={alt}
    >
      <div
        className={`flex items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-surface ${inner}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="h-[78%] w-[78%] object-contain" />
      </div>
    </div>
  );
}
