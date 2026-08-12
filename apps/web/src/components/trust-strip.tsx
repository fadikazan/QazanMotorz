import { CalendarCheck, Handshake, ShieldCheck, Wallet } from 'lucide-react';

const ITEMS = [
  {
    icon: ShieldCheck,
    ar: 'مواصفات واضحة',
    en: 'Clear specs',
  },
  {
    icon: Wallet,
    ar: 'تمويل مرن',
    en: 'Flexible financing',
  },
  {
    icon: CalendarCheck,
    ar: 'معاينة في المعرض',
    en: 'Showroom viewing',
  },
  {
    icon: Handshake,
    ar: 'متابعة بعد البيع',
    en: 'After-sale support',
  },
] as const;

export function TrustStrip({ isEn }: { isEn: boolean }) {
  return (
    <div className="lux-reveal-delay relative z-0 mt-8 w-full">
      <ul className="glass-shade mx-auto grid max-w-4xl grid-cols-2 gap-2 rounded-2xl border border-accent/20 p-2 sm:grid-cols-4 sm:gap-1 sm:p-1.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.en}
              className="flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-center sm:py-3"
            >
              <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              <span className="text-xs font-semibold text-foreground/90 sm:text-[13px]">
                {isEn ? item.en : item.ar}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
