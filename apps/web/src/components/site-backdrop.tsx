import Image from 'next/image';

/** خلفية حية + نقاط فيروزية + وهج محيطي */
export function SiteBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <Image
        src="/ads/hero/cayman-miami-blue-hero.webp?v=4"
        alt=""
        fill
        priority
        quality={85}
        sizes="100vw"
        className="site-backdrop-photo object-cover object-[center_40%] opacity-100 brightness-110 contrast-115 saturate-125"
      />
      {/* طبقة لونية فيروزية خفيفة فوق الصورة */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(61,231,255,0.18),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(30,140,180,0.16),transparent_50%)]" />
      {/* تدرج يحفظ وضوح النص دون إطفاء الحيوية */}
      <div className="site-backdrop-veil absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/40" />
      {/* النقاط محصورة في خلفية الصورة فقط */}
      <div
        className="site-backdrop-dots absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage:
            'radial-gradient(circle at center, rgba(126,243,255,0.7) 0 1.15px, transparent 1.7px)',
          backgroundSize: '22px 22px',
        }}
      />
      {/* ومضات ضوء ناعمة */}
      <div className="absolute -start-24 top-1/4 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
      <div className="absolute -end-16 bottom-1/3 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
    </div>
  );
}
