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
      <div className="site-backdrop-glow-top absolute inset-0" />
      <div className="site-backdrop-glow-bottom absolute inset-0" />
      {/* تدرج يحفظ وضوح النص دون إطفاء الحيوية */}
      <div className="site-backdrop-veil absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/40" />
      {/* النقاط محصورة في خلفية الصورة فقط */}
      <div className="site-backdrop-dots absolute inset-0" />
      {/* ومضات ضوء ناعمة */}
      <div className="absolute -start-24 top-1/4 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
      <div className="absolute -end-16 bottom-1/3 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
    </div>
  );
}
