import Image from 'next/image';

export function BrandLogo({ className, priority = false }: { className: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/qazan-logo.png"
      alt="Qazan Motors"
      width={360}
      height={117}
      priority={priority}
      className={`object-contain ${className}`}
    />
  );
}
