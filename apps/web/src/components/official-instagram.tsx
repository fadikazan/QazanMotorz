'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Instagram, ExternalLink } from 'lucide-react';
import { SITE } from '@/lib/navigation';
import { InstagramHandle } from '@/components/instagram-handle';

/** بطاقة تفتح صفحة إنستغرام الرسمية فقط */
export function OfficialInstagram() {
  const t = useTranslations('home');
  const locale = useLocale();
  const isEn = locale === 'en';

  return (
    <section className="bg-transparent py-12 md:py-14">
      <div className="mx-auto max-w-3xl px-4">
        <a
          href={SITE.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col items-center gap-5 rounded-3xl border border-accent/25 bg-surface p-8 text-center transition hover:border-accent/50 sm:flex-row sm:text-start"
        >
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[3px]">
            <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-surface p-1">
              <Image
                src="/brand/instagram/qazan-avatar-story.png"
                alt="Qazan Motors"
                width={72}
                height={72}
                className="rounded-full object-cover object-top"
              />
            </span>
          </span>

          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              <Instagram className="h-3.5 w-3.5" />
              Instagram
            </p>
            <InstagramHandle
              as="h2"
              className="mt-1 text-xl font-bold text-foreground"
              badgeClassName="h-5 w-5"
            />
            <p className="mt-1 text-sm text-foreground/60">
              {isEn
                ? 'Open the official Qazan Motors Instagram page'
                : 'افتح صفحة قازان موتورز الرسمية على إنستغرام'}
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-black group-hover:opacity-90">
            {t('instagramOfficialCta')}
            <ExternalLink className="h-4 w-4" />
          </span>
        </a>
      </div>
    </section>
  );
}
