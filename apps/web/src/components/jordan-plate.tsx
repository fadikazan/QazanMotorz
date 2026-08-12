'use client';

/**
 * لوحة أردنية: حواف نظيفة + ظل أزرق كهربائي + أرقام متكيّفة.
 */
export function JordanPlate({
  code,
  digits,
  sold = false,
  large = false,
  soldLabel = 'مباع',
}: {
  code: string;
  digits: string;
  sold?: boolean;
  large?: boolean;
  soldLabel?: string;
}) {
  const label = `${code} - ${digits}`;
  // طول العرض الفعلي (مع الشرطة والمسافات) حتى لا تُقصّ الأرقام الطويلة
  const chars = label.length;

  const cqw =
    chars <= 6
      ? 11
      : chars <= 7
        ? 9.6
        : chars <= 8
          ? 8.4
          : chars <= 9
            ? 7.4
            : chars <= 10
              ? 6.5
              : chars <= 11
                ? 5.8
                : 5.1;
  const letterSpacing = chars <= 7 ? '0.08em' : chars <= 9 ? '0.05em' : '0.03em';

  return (
    <div
      className="relative mx-auto w-full select-none"
      dir="ltr"
      style={{
        aspectRatio: '778 / 178',
        containerType: 'inline-size',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/plates/jordan-plate-blank.png?v=12"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-fill"
        draggable={false}
        style={{
          filter: 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.35))',
        }}
      />

      <div
        className="absolute z-[2] flex items-center justify-center overflow-hidden"
        style={{
          left: '23.5%',
          width: '69%',
          top: '12%',
          height: '76%',
        }}
      >
        <span
          style={{
            color: 'rgb(47, 44, 45)',
            fontFamily: 'Arial Black, Arial Narrow, Arial, Helvetica, sans-serif',
            fontWeight: 900,
            fontSize: `clamp(${large ? 24 : 16}px, ${cqw}cqw, ${large ? 48 : 38}px)`,
            letterSpacing,
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      </div>

      {sold && (
        <span className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center overflow-hidden">
          <span
            className="sold-stamp-text font-black uppercase tracking-[0.12em] text-white"
            style={{ fontSize: large ? 36 : 28 }}
          >
            {soldLabel}
          </span>
        </span>
      )}
    </div>
  );
}
