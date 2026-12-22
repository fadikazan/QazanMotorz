import Image from 'next/image';

export function BrandLogo({ className, priority = false }: { className: string; priority?: boolean }) {
  return (
    <>
      <Image
        src="/brand/qazan-logo-black.png"
        alt="Qazan Motors"
        width={360}
        height={117}
        priority={priority}
        className={`brand-logo-day object-contain ${className}`}
      />
      <Image
        src="/brand/qazan-logo.png"
        alt="Qazan Motors"
        width={360}
        height={117}
        priority={priority}
        className={`brand-logo-night object-contain ${className}`}
      />
    </>
  );
}
