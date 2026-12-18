import { Check, FileText } from 'lucide-react';
import { Money } from '@/components/money';
import { featureLabel, formatMonthYear, type CarExtras } from '@/lib/car-extras';

export function CarseerButton({ url, isEn }: { url: string; isEn: boolean }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-center justify-center gap-2 bg-attention px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
    >
      <FileText className="h-4 w-4" />
      {isEn ? 'View Carseer report' : 'عرض تقرير Carseer'}
    </a>
  );
}

/** ملخص Carseer (عند وجود تقرير) + الترخيص — الحقول الفارغة مخفية */
export function CarHistoryCard({
  extras,
  currency,
  isEn,
}: {
  extras: CarExtras;
  currency: string;
  isEn: boolean;
}) {
  const hasReport = Boolean(extras.carseerReportUrl);
  const licensedUntil = formatMonthYear(extras.licensedUntil, isEn);
  const rows: Array<[string, React.ReactNode]> = [];
  if (hasReport && extras.carseerOwners != null) {
    rows.push([isEn ? 'Owners' : 'عدد الملّاك', extras.carseerOwners]);
  }
  if (hasReport && extras.carseerAccidents != null) {
    rows.push([
      isEn ? 'Accidents' : 'الحوادث',
      extras.carseerAccidents === 0 ? (isEn ? 'None' : 'لا يوجد') : extras.carseerAccidents,
    ]);
  }
  if (licensedUntil) rows.push([isEn ? 'Licensed until' : 'مرخّصة لغاية', licensedUntil]);
  if (extras.licenseFee != null) {
    rows.push([
      isEn ? 'Annual license fee' : 'رسوم الترخيص السنوية',
      <Money key="lf" amount={extras.licenseFee} baseCurrency={currency} allowZero />,
    ]);
  }
  if (hasReport && extras.transferFee != null) {
    rows.push([
      isEn ? 'Ownership transfer fee' : 'رسوم نقل الملكية',
      <Money key="tf" amount={extras.transferFee} baseCurrency={currency} allowZero />,
    ]);
  }
  if (!rows.length) return null;

  return (
    <div className="glass-shade mt-4 rounded-2xl p-4">
      <p className="mb-1 text-sm font-bold text-foreground">
        {hasReport
          ? isEn
            ? 'Carseer report summary'
            : 'ملخص تقرير Carseer'
          : isEn
            ? 'Licensing'
            : 'الترخيص'}
      </p>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-center justify-between gap-4 border-b border-accent/10 py-2 text-sm last:border-b-0"
        >
          <span className="text-foreground/55">{label}</span>
          <span className="text-end font-semibold text-foreground">{value}</span>
        </div>
      ))}
      {hasReport && (
        <a
          href={extras.carseerReportUrl!}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-attention hover:underline"
        >
          <FileText className="h-4 w-4" />
          {isEn ? 'Full report' : 'التقرير كاملاً'}
        </a>
      )}
    </div>
  );
}

export function FeatureChecklist({ features, isEn }: { features: string[]; isEn: boolean }) {
  if (!features.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold text-foreground">
        {isEn ? 'Features' : 'الإضافات المتوفرة'}
      </h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-3 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f}
            className="flex min-w-0 items-start gap-1.5 text-[13px] leading-snug text-foreground/85 sm:gap-2 sm:text-sm"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{featureLabel(f, isEn)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ImportantDetails({
  items,
  isEn,
}: {
  items: CarExtras['importantDetails'];
  isEn: boolean;
}) {
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold text-foreground">
        {isEn ? 'Important details' : 'تفاصيل مهمة'}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <a
            key={item.url}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-shade overflow-hidden rounded-xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt={item.caption} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            {item.caption && (
              <p className="px-3 py-2 text-xs leading-snug text-foreground/80">{item.caption}</p>
            )}
          </a>
        ))}
      </div>
    </section>
  );
}
