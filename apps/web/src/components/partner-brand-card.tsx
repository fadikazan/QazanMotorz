import Image from 'next/image';
import type { ReactNode } from 'react';
import type { PartnerBrandTheme } from '@/lib/partner-brand-themes';

type Props = {
  theme: PartnerBrandTheme;
  logoUrl: string;
  logoAlt: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  href?: string | null;
  className?: string;
};

/** بطاقة شريك بثيم الهوية + لوقو أصلي مدمج + خطوط مائية */
export function PartnerBrandCard({
  theme,
  logoUrl,
  logoAlt,
  title,
  subtitle,
  children,
  href,
  className = '',
}: Props) {
  const inner = (
    <>
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className={`absolute inset-0 opacity-60 ${theme.watermarkPattern}`} />
        {logoUrl ? (
          <>
            <div className="absolute -bottom-10 -start-8 h-40 w-40 opacity-[0.14] mix-blend-screen">
              <Image src={logoUrl} alt="" fill unoptimized className="object-contain" sizes="160px" />
            </div>
            <div className="absolute -top-12 -end-10 h-32 w-32 rotate-12 opacity-[0.1] mix-blend-screen">
              <Image src={logoUrl} alt="" fill unoptimized className="object-contain" sizes="140px" />
            </div>
          </>
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />
      </div>

      <div className="relative z-[1] flex flex-1 flex-col p-4">
        {logoUrl ? (
          <div className="relative mb-3 h-14 w-full sm:h-16">
            <Image
              src={logoUrl}
              alt={logoAlt}
              fill
              unoptimized
              className="object-contain object-center mix-blend-screen"
              sizes="320px"
            />
          </div>
        ) : null}

        <div className="min-w-0">
          <div className="text-sm font-bold drop-shadow-sm">{title}</div>
          {subtitle ? <div className={`mt-0.5 text-[11px] leading-relaxed ${theme.muted}`}>{subtitle}</div> : null}
        </div>

        {children}
      </div>
    </>
  );

  const cls = `group relative flex flex-col overflow-hidden rounded-2xl border shadow-lg transition ${theme.card} ${className}`;

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }

  return <article className={cls}>{inner}</article>;
}
