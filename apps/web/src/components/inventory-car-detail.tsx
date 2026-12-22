'use client';

import { CarImage } from '@/components/car-image';

import { Link, useRouter } from '@/i18n/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { CarMediaViewer } from '@/components/car-media-viewer';
import { CarFinanceOffers } from '@/components/car-finance-offers';
import { CarCatalogPdfButton } from '@/components/car-catalog-pdf-button';
import { Money } from '@/components/money';
import { CurrencyAwareText } from '@/components/currency-aware-text';
import { ReservedBadge, SoldBadge, SoldUiShell } from '@/components/sold-badge';
import { SITE } from '@/lib/navigation';
import { showroomContact, type ShowroomService } from '@/lib/showroom';
import { payHref } from '@/lib/demo-payments';
import { PayLink } from '@/components/pay-link';
import { formatMileage } from '@/lib/utils';
import { FUEL_LABELS, INSURANCE_LABELS, originLabel, priceClarity, type CarExtras } from '@/lib/car-extras';
import { ShortlistButtons } from '@/components/shortlist-buttons';
import { PriceAlertPrompt, PurchaseRequestButton } from '@/components/car-lead-actions';
import {
  CarHistoryCard,
  CarseerButton,
  FeatureChecklist,
  ImportantDetails,
} from '@/components/car-extras-sections';
import { localizeCarCopy } from '@/lib/localize-car-copy';
import {
  AvailableColors,
  type ColorViewMode,
} from '@/components/available-colors';
import {
  CarPlateBundleCard,
  type BundlePlateOption,
} from '@/components/car-plate-bundle';
import {
  CarInsuranceOffers,
  type CarInsuranceOffer,
} from '@/components/car-insurance-offers';
import {
  CarInspectionOffers,
  type CarInspectionOffer,
} from '@/components/car-inspection-offers';
import {
  CarWarrantyOffers,
  type CarWarrantyOffer,
} from '@/components/car-warranty-offers';
import {
  RelatedCars,
  type RelatedCarCard,
} from '@/components/related-cars';

export type InventoryCarView = {
  id: string;
  title: string;
  internalCode?: string | null;
  year: number;
  mileage: number;
  zeroKm?: boolean;
  cashPrice: number;
  currency: string;
  monthlyInstallment: number | null;
  downPayment: number | null;
  financingMonths: number | null;
  fuelType: string;
  transmission: string;
  bodyType: string;
  engine: string | null;
  wheelSize: string | null;
  colorExterior: string | null;
  colorInterior: string | null;
  /** ألوان متوفرة للسيارة (بطاقات) */
  availableColors?: string[];
  /** معارض صور حقيقية لكل لون */
  galleriesByColor?: Record<string, string[]>;
  /** صور المقصورة لكل لون هيكل */
  interiorsByColor?: Record<string, string[]>;
  /** لون المقصورة لكل لون هيكل */
  interiorByExterior?: Record<string, string>;
  /** إعلانات الألوان الأخرى لنفس السيارة */
  colorVariants?: Array<{
    id: string;
    colorExterior: string | null;
    colorInterior: string | null;
    cover?: string | null;
  }>;
  /** توافق خلفي */
  interiorGallery?: string[];
  /** معرض بدون لون محدد (احتياطي) */
  defaultGallery?: string[];
  /** باقة سيارة + رقم مميز (اختياري — الرقم المفضّل) */
  bundleActive?: boolean;
  bundlePlateId?: string | null;
  bundlePlateNumber?: string | null;
  bundlePlatePrice?: number | null;
  bundlePrice?: number | null;
  /** أرقام متاحة للباقة على كل السيارات */
  bundlePlates?: BundlePlateOption[];
  /** حرة | مجمركة */
  customsStatus?: 'free' | 'cleared';
  /** عروض تأمين إسلامي — للحرة فقط */
  insuranceOffers?: CarInsuranceOffer[];
  /** فحص أوتوسكور/الشريف — لجميع السيارات */
  inspectionOffers?: CarInspectionOffer[];
  /** كفالة مرخّصة — للحرة فقط */
  warrantyOffers?: CarWarrantyOffer[];
  warranty: string | null;
  status: string;
  vin: string | null;
  plateNumber: string | null;
  make: string;
  model: string;
  trim: string | null;
  cover: string;
  gallery: string[];
  /** روابط/وسائط اختيارية لتوحيد الإعلانات القديمة */
  slug?: string;
  badge?: string | null;
  headline?: string | null;
  summary?: string | null;
  highlights?: string[];
  specTable?: Array<{ label: string; value: string }>;
  video?: string;
  vr360?: string;
  video360?: string;
  spin360?: string[];
  notes?: string[];
  extras?: CarExtras;
  /** سيارة معرض شريك: إعلان مجاني أو PRO */
  showroomService?: ShowroomService;
  /** موقع تواجد السيارة (فرع المعرض) */
  location?: {
    name: string;
    logoUrl?: string | null;
    address?: string | null;
    phone?: string | null;
    workingHours?: string | null;
    mapUrl?: string | null;
  } | null;
};

const TRANS: Record<string, { ar: string; en: string }> = {
  auto: { ar: 'أوتوماتيك', en: 'Automatic' },
  manual: { ar: 'يدوي', en: 'Manual' },
  cvt: { ar: 'CVT', en: 'CVT' },
};

const BODY: Record<string, { ar: string; en: string }> = {
  sedan: { ar: 'سيدان', en: 'Sedan' },
  suv: { ar: 'SUV', en: 'SUV' },
  hatchback: { ar: 'هاتشباك', en: 'Hatchback' },
  coupe: { ar: 'كوبيه', en: 'Coupe' },
  pickup: { ar: 'بيك أب', en: 'Pickup' },
  van: { ar: 'فان', en: 'Van' },
  crossover: { ar: 'كروس أوفر', en: 'Crossover' },
  other: { ar: 'أخرى', en: 'Other' },
};

function labelMap(map: Record<string, { ar: string; en: string }>, key: string, isEn: boolean) {
  const hit = map[key] ?? map[key?.toLowerCase?.() ?? ''];
  if (hit) return isEn ? hit.en : hit.ar;
  return key || '—';
}

/** عنوان فرعي كلماته كلها موجودة في العنوان = تكرار */
function repeatsTitle(headline: string, title: string) {
  const words = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const inTitle = new Set(words(title));
  return words(headline).every((w) => inTitle.has(w));
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-accent/10 py-2.5 text-sm last:border-b-0">
      <span className="text-foreground/55">{label}</span>
      <span className="text-end font-semibold text-foreground">{value}</span>
    </div>
  );
}

export type SiteActionFeatures = {
  booking: boolean;
  catalogPdf: boolean;
  deposit: boolean;
  financing: boolean;
};

const DEFAULT_SITE_ACTIONS: SiteActionFeatures = {
  booking: true,
  catalogPdf: true,
  deposit: true,
  financing: true,
};

export function InventoryCarDetail({
  car,
  isEn,
  siteActions = DEFAULT_SITE_ACTIONS,
  relatedCars = [],
}: {
  car: InventoryCarView;
  isEn: boolean;
  siteActions?: SiteActionFeatures;
  relatedCars?: RelatedCarCard[];
}) {
  const router = useRouter();
  /** إعلان مجاني لمعرض شريك: كل تواصل مع المعرض، وخدمات قازان لا تُعرض */
  const showroom = showroomContact({
    showroomService: car.showroomService,
    branch: car.location,
  });
  const isFreeListing = showroom !== null;
  const allActions = siteActions ?? DEFAULT_SITE_ACTIONS;
  const actions: SiteActionFeatures = {
    ...allActions,
    booking: allActions.booking && !isFreeListing,
    financing: allActions.financing && !isFreeListing,
    // قازان لا تقبض عربوناً عن سيارة معرض شريك
    deposit: allActions.deposit && !car.showroomService,
  };

  useEffect(() => {
    try {
      if (isFreeListing) {
        sessionStorage.removeItem('qazan_interest_car_id');
        sessionStorage.removeItem('qazan_interest_car_title');
        return;
      }
      sessionStorage.setItem('qazan_interest_car_id', car.id);
      sessionStorage.setItem('qazan_interest_car_title', car.title);
    } catch {
      /* ignore */
    }
  }, [car.id, car.title, isFreeListing]);

  const sold = car.status === 'sold';
  const reserved = car.status === 'reserved';
  const [highlightActive, setHighlightActive] = useState(0);
  const [priceAlertOpen, setPriceAlertOpen] = useState(false);

  const colorOptions = useMemo(() => {
    const fromVariants = (car.colorVariants ?? [])
      .map((v) => v.colorExterior?.trim())
      .filter((c): c is string => Boolean(c));
    const listed = (car.availableColors ?? []).filter((c) => c && !c.startsWith('__'));
    const merged = [...new Set([...fromVariants, ...listed])];
    if (merged.length) return merged;
    if (car.colorExterior) return [car.colorExterior];
    return Object.keys(car.galleriesByColor ?? {}).filter(
      (c) => (car.galleriesByColor?.[c]?.length ?? 0) > 0,
    );
  }, [car.availableColors, car.colorExterior, car.colorVariants, car.galleriesByColor]);

  const colorsWithPhotos = useMemo(
    () => colorOptions.filter((c) => (car.galleriesByColor?.[c]?.length ?? 0) > 0),
    [colorOptions, car.galleriesByColor],
  );

  const interiorsWithPhotos = useMemo(
    () =>
      colorOptions.filter((c) => (car.interiorsByColor?.[c]?.length ?? 0) > 0),
    [colorOptions, car.interiorsByColor],
  );

  const exteriorPreviews = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of colorOptions) {
      const url = car.galleriesByColor?.[c]?.[0];
      if (url) map[c] = url;
    }
    for (const v of car.colorVariants ?? []) {
      const key = v.colorExterior?.trim();
      if (key && v.cover && !map[key]) map[key] = v.cover;
    }
    return map;
  }, [colorOptions, car.galleriesByColor, car.colorVariants]);

  const interiorPreviews = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of colorOptions) {
      const url = car.interiorsByColor?.[c]?.[0];
      if (url) map[c] = url;
    }
    return map;
  }, [colorOptions, car.interiorsByColor]);

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ColorViewMode>('exterior');

  useEffect(() => {
    setSelectedColor(
      car.colorExterior || colorsWithPhotos[0] || colorOptions[0] || null,
    );
    setViewMode('exterior');
    setHighlightActive(0);
  }, [car.id, car.colorExterior, colorsWithPhotos, colorOptions]);

  function selectColor(color: string) {
    const variant = (car.colorVariants ?? []).find(
      (v) => (v.colorExterior?.trim() || '') === color,
    );
    if (variant && variant.id !== car.id) {
      router.push(`/inventory/${variant.id}`);
      return;
    }
    setSelectedColor(color);
    setViewMode('exterior');
  }

  const activeGallery = useMemo(() => {
    if (selectedColor && viewMode === 'interior') {
      const int = car.interiorsByColor?.[selectedColor];
      if (int?.length) return int;
    }
    if (selectedColor && car.galleriesByColor?.[selectedColor]?.length) {
      return car.galleriesByColor[selectedColor]!;
    }
    if (colorsWithPhotos[0] && car.galleriesByColor?.[colorsWithPhotos[0]]?.length) {
      return car.galleriesByColor[colorsWithPhotos[0]]!;
    }
    if (car.defaultGallery?.length) return car.defaultGallery;
    return car.gallery;
  }, [
    selectedColor,
    viewMode,
    colorsWithPhotos,
    car.galleriesByColor,
    car.interiorsByColor,
    car.defaultGallery,
    car.gallery,
  ]);

  const activeCover = activeGallery[0] ?? car.cover;

  useEffect(() => {
    setHighlightActive(0);
  }, [selectedColor, viewMode]);

  const fuel = labelMap(FUEL_LABELS, car.fuelType, isEn);
  const transmission = labelMap(TRANS, car.transmission, isEn);
  const body = labelMap(BODY, car.bodyType, isEn);

  const waNumber = showroom ? showroom.waNumber : SITE.whatsapp;
  const waHref = useMemo(() => {
    if (!waNumber) return null;
    if (isFreeListing) {
      const url = `${SITE.website}${isEn ? '/en' : ''}/inventory/${car.id}`;
      const text = isEn
        ? `Hello, I saw ${car.title} on Qazan Motors and I'm interested.\n${url}`
        : `مرحبا، شفت ${car.title} على موقع قازان موتورز ومهتم فيها.\n${url}`;
      return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
    }
    const msg = isEn
      ? `Hello, I'm interested in ${car.title} (${car.internalCode || car.id})`
      : `مرحبا، مهتم بالسيارة ${car.title} (${car.internalCode || car.id})`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
  }, [car, isEn, isFreeListing, waNumber]);

  const callHref = showroom ? showroom.callHref : `tel:${SITE.phone}`;

  const descriptionLines = useMemo(() => {
    // المميزات لها قسم منفصل — هنا الوصف المختصر فقط
    if (car.highlights?.length) return [];
    const lines: string[] = [];
    if (body) lines.push(body);
    if (fuel) lines.push(fuel);
    if (transmission) lines.push(transmission);
    if (car.engine) lines.push(car.engine);
    if (car.colorExterior) {
      lines.push(isEn ? `Exterior: ${car.colorExterior}` : `اللون الخارجي: ${car.colorExterior}`);
    }
    if (car.colorInterior) {
      lines.push(isEn ? `Interior: ${car.colorInterior}` : `اللون الداخلي: ${car.colorInterior}`);
    }
    if (car.trim) lines.push(car.trim);
    return lines;
  }, [body, fuel, transmission, car, isEn]);

  const featureChecks = useMemo(() => {
    if (car.highlights?.length) return car.highlights;
    const items: string[] = [];
    items.push(fuel);
    items.push(transmission);
    items.push(body);
    if (car.engine) items.push(localizeCarCopy(car.engine, isEn));
    if (car.warranty) {
      const w = localizeCarCopy(car.warranty, isEn);
      items.push(isEn ? `Warranty: ${w}` : `ضمان: ${w}`);
    }
    if (car.financingMonths) {
      items.push(
        isEn
          ? `Financing up to ${car.financingMonths} months`
          : `تمويل حتى ${car.financingMonths} شهر`,
      );
    }
    if (car.downPayment) {
      items.push(isEn ? 'Down payment available' : 'دفعة أولى متاحة');
    }
    if (car.plateNumber) {
      items.push(isEn ? `Plate: ${car.plateNumber}` : `لوحة: ${car.plateNumber}`);
    }
    return [...new Set(items.filter(Boolean))];
  }, [car, fuel, transmission, body, isEn]);

  const noteLines = useMemo(() => {
    const notes = [...(car.notes ?? [])];
    if (car.warranty) {
      const w = localizeCarCopy(car.warranty, isEn);
      notes.push(isEn ? `Warranty: ${w}` : `الضمان: ${w}`);
    }
    if (reserved) {
      notes.push(isEn ? 'This vehicle is currently reserved.' : 'هذه المركبة محجوزة حالياً.');
    }
    if (sold) {
      notes.push(isEn ? 'This vehicle has been sold.' : 'تم بيع هذه المركبة.');
    }
    return notes;
  }, [car.notes, car.warranty, reserved, sold, isEn]);

  const hasPrice = car.cashPrice > 0;
  /** الحاسبة وعرض السعر الرسمي والـ PDF فقط لسيارة متاحة بسعر حقيقي */
  const showFinance = !sold && actions.financing && hasPrice;
  const financeSlug = car.slug || car.id;

  const highlightPhotos = [...new Set(activeGallery.filter(Boolean))];
  const highlightCount = highlightPhotos.length;
  const activeHighlight =
    highlightCount > 0 ? ((highlightActive % highlightCount) + highlightCount) % highlightCount : 0;

  function goHighlight(delta: number) {
    if (highlightCount <= 1) return;
    setHighlightActive((i) => (i + delta + highlightCount * 10) % highlightCount);
  }

  const highlightSlots =
    highlightCount === 0
      ? []
      : highlightCount === 1
        ? [{ url: highlightPhotos[0]!, index: 0, role: 'center' as const }]
        : highlightCount === 2
          ? [
              {
                url: highlightPhotos[activeHighlight]!,
                index: activeHighlight,
                role: 'center' as const,
              },
              {
                url: highlightPhotos[(activeHighlight + 1) % highlightCount]!,
                index: (activeHighlight + 1) % highlightCount,
                role: 'next' as const,
              },
            ]
          : [
              {
                url: highlightPhotos[(activeHighlight - 1 + highlightCount) % highlightCount]!,
                index: (activeHighlight - 1 + highlightCount) % highlightCount,
                role: 'prev' as const,
              },
              {
                url: highlightPhotos[activeHighlight]!,
                index: activeHighlight,
                role: 'center' as const,
              },
              {
                url: highlightPhotos[(activeHighlight + 1) % highlightCount]!,
                index: (activeHighlight + 1) % highlightCount,
                role: 'next' as const,
              },
            ];

  const extras = car.extras;
  const extraSpecs: Array<[string, string]> = [];
  if (extras) {
    const origin = originLabel(extras.origin, isEn);
    const km = isEn ? 'km' : 'كم';
    if (origin) extraSpecs.push([isEn ? 'Origin' : 'المنشأ', origin]);
    const insurance = extras.insuranceType ? INSURANCE_LABELS[extras.insuranceType] : null;
    if (insurance) extraSpecs.push([isEn ? 'Insurance' : 'التأمين', isEn ? insurance.en : insurance.ar]);
    if (extras.engineCc) extraSpecs.push([isEn ? 'Engine capacity' : 'سعة المحرك', `\u2066${extras.engineCc.toLocaleString('en-US')} cc\u2069`]);
    if (extras.cylinders) extraSpecs.push([isEn ? 'Cylinders' : 'السلندرات', String(extras.cylinders)]);
    if (extras.horsepower) extraSpecs.push([isEn ? 'Power' : 'القوة', `${extras.horsepower} ${isEn ? 'hp' : 'حصان'}`]);
    if (extras.batteryKwh) extraSpecs.push([isEn ? 'Battery' : 'سعة البطارية', `\u2066${extras.batteryKwh} kWh\u2069`]);
    if (extras.rangeKm) extraSpecs.push([isEn ? 'Range' : 'المدى', `${extras.rangeKm.toLocaleString('en-US')} ${km}`]);
  }
  const listedDate = extras?.publishedAt
    ? new Date(extras.publishedAt).toLocaleDateString(isEn ? 'en-GB' : 'ar-JO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const renderAbout = (compact: boolean) => {
    const wide = compact ? '' : 'lg:grid-cols-3';
    return (
      <>
        {/* الوصف — نص مختصر إن وُجد، وإلا نقاط مشتقة */}
        {(car.summary || descriptionLines.length > 0) && (
          <section className={compact ? 'mt-7' : 'mt-10'}>
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {isEn ? 'Description' : 'الوصف'}
            </h2>
            {car.summary ? (
              <CurrencyAwareText
                text={car.summary}
                baseCurrency={car.currency}
                className="text-base leading-relaxed text-foreground/80"
              />
            ) : (
              <ul className="space-y-2 text-base leading-relaxed text-foreground/80">
                {descriptionLines.map((line) => (
                  <li key={line}>
                    <CurrencyAwareText text={line} baseCurrency={car.currency} as="span" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* المواصفات / التجهيزات — شبكة بعلامات صح */}
        {featureChecks.length > 0 && !car.highlights?.length && (
          <section className={compact ? 'mt-7' : 'mt-10'}>
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {isEn ? 'Specifications' : 'المواصفات'}
            </h2>
            <div className={`grid grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-3 ${wide}`}>
              {featureChecks.map((item) => (
                <div key={item} className="flex min-w-0 items-start gap-1.5 text-[13px] leading-snug text-foreground/85 sm:gap-2 sm:text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {!!car.highlights?.length && (
          <section className={compact ? 'mt-7' : 'mt-10'}>
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {isEn ? 'Highlights' : 'أبرز المميزات'}
            </h2>
            <div className={`grid grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-3 ${wide}`}>
              {car.highlights.map((item) => (
                <div key={item} className="flex min-w-0 items-start gap-1.5 text-[13px] leading-snug text-foreground/85 sm:gap-2 sm:text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </>
    );
  };

  return (
    <div className="bg-transparent pb-16">
      {(sold || reserved) && (
      <div className="glass-panel border-b border-accent/20">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 py-3">
          {sold ? (
            <span className="rounded-full border border-foreground/40 bg-foreground/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-foreground">
              {isEn ? 'Sold' : 'مباع'}
            </span>
          ) : reserved ? (
            <span className="rounded-full border border-attention/50 bg-attention/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-attention">
              {isEn ? 'Reserved' : 'محجوزة'}
            </span>
          ) : null}
        </div>
      </div>
      )}

      <div className="mx-auto max-w-7xl px-4 pt-8">
        <SoldUiShell sold={sold}>
          <div className="ev-glow glass-shade glass-no-dots overflow-hidden rounded-3xl">
            <div className="grid min-w-0 lg:grid-cols-2">
              {/* المعرض — يسار/أول */}
              <div className="relative min-w-0 border-b border-accent/15 lg:border-b-0 lg:border-e">
                {extras?.carseerReportUrl && !sold && (
                  <CarseerButton url={extras.carseerReportUrl} isEn={isEn} />
                )}
                <CarMediaViewer
                  title={car.title}
                  cover={activeCover}
                  gallery={activeGallery}
                  video={car.video}
                  vr360={car.vr360}
                  video360={car.video360}
                  spin360={car.spin360}
                  badge={car.badge ?? undefined}
                  year={car.year}
                  isEn={isEn}
                  sold={false}
                />
                {sold && (
                  <div className="pointer-events-none absolute inset-0 z-20">
                    <SoldBadge />
                  </div>
                )}
                {reserved && !sold && (
                  <div className="pointer-events-none absolute inset-0 z-20">
                    <ReservedBadge />
                  </div>
                )}
                <div className="hidden px-6 pb-7 lg:block">{renderAbout(true)}</div>
              </div>

              {/* بطاقة المواصفات والأزرار — مثل 4jayed */}
              <div className="flex min-w-0 flex-col p-4 sm:p-7">
                {(car.badge || sold || reserved || car.customsStatus === 'free') && (
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {car.badge && !sold && (
                      <span className="inline-flex w-fit items-center rounded-full border border-attention/50 bg-attention/15 px-3 py-1 text-xs font-semibold text-attention">
                        {car.badge}
                      </span>
                    )}
                    {car.customsStatus === 'free' && !sold && (
                      <span className="inline-flex w-fit items-center rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                        {isEn ? 'Free zone' : 'حرة'}
                      </span>
                    )}
                  </div>
                )}

                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {car.title}
                </h1>
                {car.location?.name && (
                  (() => {
                    const mapsHref =
                      car.location.mapUrl ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [car.location.name, car.location.address].filter(Boolean).join(' '),
                      )}`;
                    const label = (
                      <>
                        <MapPin className="h-4 w-4 shrink-0" />
                        <span>
                          {isEn ? 'Viewing location:' : 'مكان المعاينة:'}{' '}
                          <span className="font-semibold">{car.location.name}</span>
                          {car.location.address ? ` — ${car.location.address}` : ''}
                        </span>
                      </>
                    );
                    return (
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex max-w-full items-center gap-1.5 text-sm text-accent underline-offset-2 transition hover:underline"
                        title={isEn ? 'Open in Maps' : 'فتح على الخرائط'}
                      >
                        {label}
                      </a>
                    );
                  })()
                )}
                {car.headline && !repeatsTitle(car.headline, car.title) && (
                  <CurrencyAwareText
                    text={car.headline}
                    baseCurrency={car.currency}
                    className="mt-3 text-sm leading-relaxed text-foreground/70 sm:text-base"
                  />
                )}

                <div className="mb-5 mt-6">
                  <div className="glass-shade rounded-2xl p-4">
                    <p className="text-xs text-foreground/55">{isEn ? 'Price' : 'السعر'}</p>
                    <p
                      className={`mt-1 font-bold ${
                        sold
                          ? 'text-xl text-foreground'
                          : car.cashPrice > 0
                            ? 'text-xl text-attention'
                            : 'text-base text-foreground/55'
                      }`}
                    >
                      {sold ? (
                        isEn ? 'Sold' : 'مباع'
                      ) : car.cashPrice > 0 ? (
                        <Money amount={car.cashPrice} baseCurrency={car.currency} />
                      ) : (
                        isEn ? 'Price on request' : 'السعر عند الاستفسار'
                      )}
                    </p>
                    {!sold && hasPrice && priceClarity(extras, isEn) && (
                      <p className="mt-1.5 text-xs font-semibold text-foreground/70">
                        {priceClarity(extras, isEn)}
                      </p>
                    )}
                    {!sold && (
                      <Link
                        href="/guides/ownership-transfer"
                        className="mt-1.5 inline-block text-[11px] font-semibold text-accent hover:underline"
                      >
                        {isEn ? 'Ownership transfer & licensing guide' : 'كيف يتم نقل الملكية والترخيص؟'}
                      </Link>
                    )}
                    {showFinance && car.cashPrice > 0 && (
                      <p className="mt-2 text-[11px] text-foreground/45">
                        {isEn
                          ? 'Monthly installments are calculated below via Islamic banks.'
                          : 'القسط الشهري يُحسب أدناه عبر البنوك الإسلامية.'}
                      </p>
                    )}
                  </div>
                  {!sold && (
                    <>
                      {!isFreeListing && (
                        <PurchaseRequestButton
                          carId={car.id}
                          carTitle={car.title}
                          isEn={isEn}
                          financeAvailable={showFinance}
                        />
                      )}
                      <ShortlistButtons
                        id={car.id}
                        variant="full"
                        car={{ price: car.cashPrice, title: car.title, cover: car.cover || null }}
                        onSaved={() => hasPrice && setPriceAlertOpen(true)}
                      />
                      {priceAlertOpen && <PriceAlertPrompt carId={car.id} isEn={isEn} />}
                    </>
                  )}
                </div>

                <div className="glass-shade rounded-2xl px-4 py-1">
                  <SpecRow label={isEn ? 'Make' : 'الماركة'} value={car.make} />
                  <SpecRow label={isEn ? 'Model' : 'الموديل'} value={car.model} />
                  {car.trim && <SpecRow label={isEn ? 'Trim' : 'الفئة'} value={car.trim} />}
                  <SpecRow label={isEn ? 'Year' : 'السنة'} value={String(car.year)} />
                  <SpecRow
                    label={isEn ? 'Mileage' : 'العداد'}
                    value={formatMileage(car.mileage, isEn, car.zeroKm)}
                  />
                  <SpecRow label={isEn ? 'Transmission' : 'القير'} value={transmission} />
                  {car.engine && (
                    <SpecRow label={isEn ? 'Engine' : 'المحرك'} value={car.engine} />
                  )}
                  {extraSpecs.map(([label, value]) => (
                    <SpecRow key={label} label={label} value={value} />
                  ))}
                  {car.wheelSize && (
                    <SpecRow label={isEn ? 'Wheel size' : 'قياس الجنط'} value={car.wheelSize} />
                  )}
                  <SpecRow label={isEn ? 'Energy type' : 'الوقود'} value={fuel} />
                  <SpecRow label={isEn ? 'Body type' : 'الهيكل'} value={body} />
                  {(selectedColor
                    ? car.interiorByExterior?.[selectedColor]
                    : null) ||
                  car.colorInterior ? (
                    <SpecRow
                      label={isEn ? 'Interior color' : 'اللون الداخلي'}
                      value={
                        (selectedColor
                          ? car.interiorByExterior?.[selectedColor]
                          : undefined) ||
                        car.colorInterior ||
                        '—'
                      }
                    />
                  ) : null}
                  {car.warranty && (
                    <SpecRow label={isEn ? 'Warranty' : 'الضمان'} value={car.warranty} />
                  )}
                  {listedDate && (
                    <SpecRow label={isEn ? 'Listed on' : 'تاريخ النشر'} value={listedDate} />
                  )}
                  {car.internalCode && (
                    <SpecRow label={isEn ? 'Stock code' : 'رمز المخزون'} value={car.internalCode} />
                  )}
                </div>

                {extras && <CarHistoryCard extras={extras} currency={car.currency} isEn={isEn} />}

                <AvailableColors
                  colors={colorOptions}
                  isEn={isEn}
                  selected={selectedColor ?? car.colorExterior}
                  viewMode={viewMode}
                  onSelect={selectColor}
                  onViewMode={setViewMode}
                  interiorsWithPhotos={interiorsWithPhotos}
                  interiorByExterior={car.interiorByExterior}
                  exteriorPreviews={exteriorPreviews}
                  interiorPreviews={interiorPreviews}
                  fallbackPreview={car.cover || car.gallery[0]}
                />

                {car.status === 'available' && hasPrice && (car.bundlePlates?.length ?? 0) > 0 && (
                  <CarPlateBundleCard
                    isEn={isEn}
                    bundle={{
                      carPrice: car.cashPrice,
                      currency: car.currency,
                      carId: car.id,
                      carTitle: car.title,
                      preferredPlateId: car.bundlePlateId,
                      plates: car.bundlePlates!,
                    }}
                  />
                )}

                {!sold && car.customsStatus === 'free' && (
                  <CarInsuranceOffers
                    isEn={isEn}
                    currency={car.currency}
                    offers={car.insuranceOffers ?? []}
                  />
                )}

                {!sold && car.customsStatus === 'free' && (
                  <CarWarrantyOffers
                    isEn={isEn}
                    currency={car.currency}
                    offers={car.warrantyOffers ?? []}
                  />
                )}

                {!sold && (
                  <CarInspectionOffers
                    isEn={isEn}
                    currency={car.currency}
                    offers={car.inspectionOffers ?? []}
                  />
                )}

                {car.location && (
                  <div className="glass-shade mt-4 rounded-2xl p-4">
                    <div className="flex items-start gap-3">
                      {car.location.logoUrl ? (
                        <div
                          className="shrink-0 rounded-full p-[2px]"
                          style={{
                            background:
                              'conic-gradient(from 210deg, #f9a825, #e1306c, #c13584, #833ab4, #5851db, #405de6, #f9a825)',
                          }}
                        >
                          <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-surface">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={car.location.logoUrl}
                              alt={car.location.name}
                              className="h-[78%] w-[78%] object-contain"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-accent/10 p-2 text-accent">
                          <MapPin className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
                          {isEn ? 'Viewing location' : 'مكان المعاينة'}
                        </p>
                        {(() => {
                          const mapsHref =
                            car.location.mapUrl ||
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              [car.location.name, car.location.address].filter(Boolean).join(' '),
                            )}`;
                          return (
                            <a
                              href={mapsHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 block font-bold text-foreground underline-offset-2 transition hover:text-accent hover:underline"
                              title={isEn ? 'Open in Maps' : 'فتح على الخرائط'}
                            >
                              {car.location.name}
                            </a>
                          );
                        })()}
                        {car.location.address && (
                          <p className="mt-1 text-sm text-foreground/65">{car.location.address}</p>
                        )}
                        {car.location.workingHours && (
                          <p className="mt-1 text-sm text-foreground/55">
                            {isEn ? 'Hours' : 'الدوام'}: {car.location.workingHours}
                          </p>
                        )}
                        {car.location.phone && (
                          <p className="mt-1 text-sm text-foreground/55" dir="ltr">
                            {car.location.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 space-y-3">
                  {sold ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="rounded-xl border border-foreground/40 bg-foreground/10 px-4 py-2.5 text-sm font-bold text-foreground">
                        {isEn ? 'This vehicle has been sold' : 'تم بيع هذه المركبة'}
                      </p>
                      {actions.catalogPdf && <CarCatalogPdfButton car={car} />}
                    </div>
                  ) : (
                    <>
                      {actions.booking && (
                        <Link
                          href={`/booking?carId=${encodeURIComponent(car.id)}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-attention bg-attention px-4 py-3.5 text-base font-bold text-white shadow-[0_0_28px_-8px_rgba(217,119,87,0.75)] transition hover:opacity-90"
                        >
                          <CalendarCheck className="h-5 w-5" />
                          {isEn ? 'Book a viewing' : 'احجز معاينة'}
                        </Link>
                      )}
                      <div className={`grid gap-2 ${waHref ? 'sm:grid-cols-2' : ''}`}>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                          >
                            <MessageCircle className="h-4 w-4" />
                            {isFreeListing
                              ? isEn ? 'WhatsApp the showroom' : 'واتساب المعرض'
                              : isEn ? 'WhatsApp' : 'واتساب'}
                          </a>
                        )}
                        <a
                          href={callHref}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                        >
                          <Phone className="h-4 w-4" />
                          {isFreeListing
                            ? isEn ? 'Call the showroom' : 'اتصل بالمعرض'
                            : isEn ? 'Call' : 'اتصل'}
                        </a>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {actions.deposit && (
                          <PayLink
                            isEn={isEn}
                            href={payHref({
                              kind: 'deposit',
                              ref: car.id,
                              label: car.title,
                            })}
                            className="glass-shade inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-accent transition hover:border-accent/50"
                          >
                            <CreditCard className="h-4 w-4" />
                            {isEn ? 'Pay deposit' : 'ادفع عربوناً'}
                          </PayLink>
                        )}
                        {actions.catalogPdf && hasPrice && (
                          <CarCatalogPdfButton car={car} className="w-full sm:w-auto" />
                        )}
                        {actions.financing && (
                          <Link
                            href={`/financing/apply?${new URLSearchParams({
                              carId: car.id,
                              carTitle: car.title,
                              ...(hasPrice && { carValue: String(car.cashPrice) }),
                            }).toString()}`}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent/40 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                          >
                            {isEn ? 'Financing request' : 'طلب تمويل'}
                          </Link>
                        )}
                      </div>
                    </>
                  )}
                  {!sold && (
                    <p className="text-[11px] text-foreground/45">
                      {isFreeListing
                        ? isEn
                          ? `This car belongs to ${showroom.name}. Agree on price, viewing and payment with the showroom directly.`
                          : `هذه السيارة لدى ${showroom.name}. السعر والمعاينة والدفع بالاتفاق مع المعرض مباشرة.`
                        : isEn
                          ? 'Book a viewing first — then confirm price, availability, and financing with us.'
                          : 'احجز معاينة أولاً — ثم نؤكد معك السعر والتوفر والتمويل.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </SoldUiShell>

        {/* مواصفات تفصيلية (للإعلانات الغنية) */}
        {!!car.specTable?.length && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {isEn ? 'Technical specs' : 'المواصفات الفنية'}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {car.specTable.map((s) => (
                <div
                  key={`${s.label}-${s.value}`}
                  className="glass-shade flex items-center justify-between rounded-xl px-3 py-2 text-sm"
                >
                  <span className="text-primary/55">{s.label}</span>
                  <span className="font-semibold text-primary">{s.value}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="lg:hidden">{renderAbout(false)}</div>

        <FeatureChecklist features={extras?.features ?? []} isEn={isEn} />
        <ImportantDetails items={extras?.importantDetails ?? []} isEn={isEn} />

        {/* ملاحظات */}
        {noteLines.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {isEn ? 'Notes' : 'ملاحظات'}
            </h2>
            <div className="space-y-2 text-sm leading-relaxed text-foreground/75">
              {noteLines.map((n) => (
                <CurrencyAwareText key={n} text={n} baseCurrency={car.currency} />
              ))}
            </div>
          </section>
        )}

        {/* معالم بصرية — كاروسيل متداخل مع أسهم */}
        {highlightCount > 0 && (
          <section className="mt-10">
            <h2 className="mb-5 text-xl font-bold text-foreground">
              {isEn ? 'Physical highlights' : 'معالم السيارة'}
            </h2>

            <div className="relative mx-auto max-w-4xl px-12 sm:px-14">
              {highlightCount > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={isEn ? 'Previous image' : 'الصورة السابقة'}
                    onClick={() => goHighlight(isEn ? -1 : 1)}
                    className="absolute start-0 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-lg backdrop-blur transition hover:bg-black/75"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    aria-label={isEn ? 'Next image' : 'الصورة التالية'}
                    onClick={() => goHighlight(isEn ? 1 : -1)}
                    className="absolute end-0 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-lg backdrop-blur transition hover:bg-black/75"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                </>
              )}

              <div className="flex min-h-[180px] items-center justify-center overflow-visible py-4 sm:min-h-[260px]">
                {highlightSlots.map((slot) => {
                  const isCenter = slot.role === 'center';
                  return (
                    <button
                      key={`${slot.role}-${slot.index}`}
                      type="button"
                      onClick={() => {
                        if (!isCenter) setHighlightActive(slot.index);
                      }}
                      className={`relative aspect-[4/3] shrink-0 overflow-hidden rounded-3xl border border-white/10 bg-muted shadow-2xl transition-all duration-300 ${
                        isCenter
                          ? 'z-30 -mx-2 w-[62%] max-w-[400px] scale-105 sm:-mx-3'
                          : 'z-10 w-[34%] max-w-[220px] -mx-[2%] scale-90 opacity-80'
                      }`}
                    >
                      <CarImage width={400} height={300} sizes="(max-width:640px) 62vw, 400px"
                        src={slot.url}
                        alt={`${car.title} — ${slot.index + 1}`}
                        className="h-full w-full object-cover"
                        draggable={false}
                      />
                    </button>
                  );
                })}
              </div>

              {highlightCount > 1 && (
                <p className="mt-1 text-center text-sm font-semibold text-foreground/55">
                  {activeHighlight + 1} / {highlightCount}
                </p>
              )}
            </div>
          </section>
        )}

        {/* حاسبة التمويل الحلال — لكل السيارات */}
        {showFinance && (
          <CarFinanceOffers
            carId={car.id}
            carSlug={financeSlug}
            carTitle={car.title}
            carPrice={car.cashPrice}
            currency={car.currency}
          />
        )}

        <RelatedCars cars={relatedCars} isEn={isEn} />
      </div>
    </div>
  );
}
