'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { ShieldCheck } from 'lucide-react';
import { mapPartnerToFinanceBank, type FinanceBank } from '@/lib/finance-banks';
import { getFinancingPartners } from '@/lib/api';

export function FinanceBankLogos({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const [banks, setBanks] = useState<FinanceBank[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getFinancingPartners()
      .then((rows) => {
        if (!cancelled) {
          setBanks(Array.isArray(rows) ? rows.map(mapPartnerToFinanceBank) : []);
        }
      })
      .catch(() => {
        if (!cancelled) setBanks([]);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded || banks.length === 0) return null;

  return (
    <div className="bank-list space-y-3">
      <p className="inline-flex items-center gap-1.5 rounded-full border border-success/35 bg-success/10 px-3 py-1 text-[11px] font-bold text-success">
        <ShieldCheck className="h-3.5 w-3.5" />
        {isEn ? 'Halal Islamic banking partners' : 'شركاء بنوك إسلامية — تمويل حلال'}
      </p>
      <div
        className={`bank-grid grid gap-3 ${
          compact
            ? 'grid-cols-2 [&>*:last-child:nth-child(odd)]:col-span-2 [&>*:last-child:nth-child(odd)]:mx-auto [&>*:last-child:nth-child(odd)]:w-[calc(50%-0.375rem)]'
            : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {banks.map((bank) => (
          <div
            key={bank.id}
            className={`bank-partner glass-shade flex min-w-0 gap-3 rounded-2xl p-3 transition hover:border-accent/45 ${
              compact ? 'flex-col items-stretch text-center' : 'items-center'
            }`}
          >
            <div
              className={`bank-logo relative shrink-0 overflow-hidden rounded-xl bg-black ${
                compact ? 'h-14 w-full' : 'h-16 w-[10.5rem] sm:h-[4.5rem] sm:w-[12rem]'
              }`}
            >
              <Image
                src={bank.logo}
                alt={isEn ? bank.nameEn : bank.nameAr}
                fill
                unoptimized
                className="object-contain p-1.5"
                sizes="192px"
              />
            </div>
            <div className="min-w-0">
              <p className={`font-bold text-foreground ${compact ? 'text-xs leading-snug' : 'truncate text-sm'}`}>
                {isEn ? bank.nameEn : bank.nameAr}
              </p>
              <p className="truncate text-[11px] text-success/90">
                {isEn ? bank.productEn : bank.productAr}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
