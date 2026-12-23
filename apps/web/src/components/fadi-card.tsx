'use client';

import { useRef } from 'react';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import { MessageCircle, X } from 'lucide-react';
import { SITE } from '@/lib/navigation';

export function FadiCard({ className }: { className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const en = useLocale() === 'en';
  const title = en ? 'Hi, I’m Fadi Qazan' : 'أهلًا، أنا فادي قازان';
  const greeting = en ? 'Hi Fadi, I’m looking for a car.' : 'أهلًا فادي، بدوّر على سيارة.';
  return (
    <>
      <button type="button" aria-label={en ? 'Meet Fadi Qazan' : 'تعرّف على فادي قازان'} aria-haspopup="dialog"
        className={`min-w-0 cursor-pointer rounded-full transition hover:ring-2 hover:ring-accent focus-visible:ring-2 focus-visible:ring-accent ${className}`}
        onClick={() => dialog.current?.showModal()}>
        <Image src="/brand/qazan-mark-cut.png" alt="" width={156} height={156} priority className="brand-portrait h-auto w-full object-contain" />
      </button>
      <dialog ref={dialog} dir={en ? 'ltr' : 'rtl'} aria-label={title}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        className="fixed inset-0 m-auto w-[min(90vw,24rem)] rounded-3xl border border-cyan-200/25 bg-[#071420] text-center text-white shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm">
        <div className="relative bg-[radial-gradient(ellipse_at_top,#154359,transparent_64%)] px-7 py-8">
          <button type="button" className="absolute end-3 top-3 rounded-full p-2 hover:bg-white/15"
            aria-label={en ? 'Close' : 'إغلاق'} onClick={() => dialog.current?.close()}><X size={20}/></button>
          <Image src="/brand/qazan-mark.png" alt="" width={108} height={108} className="mx-auto rounded-full bg-[#000] ring-2 ring-[#3de7ff] ring-offset-4 ring-offset-[#071420]" />
          <h2 className="mt-6 text-2xl font-bold">{title}</h2>
          <p className="my-4 text-sm leading-7 text-slate-200">{en
            ? 'Tell me your budget and how you drive. I’ll help you narrow down the options and arrange a viewing.'
            : 'احكيلي عن ميزانيتك وكيف بتستخدم سيارتك، وبساعدك تختار السيارة المناسبة ونرتّب موعد لمعاينتها.'}</p>
          <a className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3de7ff] px-6 py-3 font-bold text-[#03101c]"
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(greeting)}`} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={19}/>{en ? 'Chat on WhatsApp' : 'تواصل معي على واتساب'}
          </a>
        </div>
      </dialog>
    </>
  );
}
