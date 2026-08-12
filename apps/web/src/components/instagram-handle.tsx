import { BadgeCheck } from 'lucide-react';
import { SITE } from '@/lib/navigation';

/** اسم حساب إنستغرام مع علامة التوثيق */
export function InstagramHandle({
  showAt = true,
  className = '',
  badgeClassName = '',
  as: Tag = 'span',
}: {
  showAt?: boolean;
  className?: string;
  badgeClassName?: string;
  as?: 'span' | 'h2' | 'p';
}) {
  const name = showAt ? SITE.instagramHandle : SITE.instagramHandle.replace(/^@/, '');

  return (
    <Tag className={`inline-flex max-w-full items-center gap-1 ${className}`} dir="ltr">
      <span className="truncate">{name}</span>
      <BadgeCheck
        className={`shrink-0 text-[#3897f0] ${badgeClassName || 'h-4 w-4'}`}
        fill="currentColor"
        stroke="white"
        strokeWidth={1.5}
        aria-label="Verified"
      />
    </Tag>
  );
}
