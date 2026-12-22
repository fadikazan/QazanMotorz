import { notFound } from 'next/navigation';
import { isInstallmentClaim, stripInstallmentClaims } from '@/lib/strip-installment-claims';
import { getLocale } from 'next-intl/server';
import { getBundlePlates, getCar, getCars, getCatalogVisibility, getSiteActionFeatures } from '@/lib/api';
import {
  InventoryCarDetail,
  type InventoryCarView,
} from '@/components/inventory-car-detail';
import {
  localizeCarCopy,
  localizePlaceCopy,
  localizeSpecLabel,
  localizeSpecValue,
  localizeWorkingHours,
} from '@/lib/localize-car-copy';
import { SITE } from '@/lib/navigation';
import { parseShowroomService } from '@/lib/showroom';
import { pickRelatedCars } from '@/lib/related-cars';
import { parseCarExtras } from '@/lib/car-extras';
import { formatMileage } from '@/lib/utils';

/** دائماً اجلب أحدث بيانات السيارة والفرع */
export const dynamic = 'force-dynamic';
export const revalidate = 0;

function nameOf(v: unknown): string {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && v !== null && 'name' in v) {
    return String((v as { name: string }).name ?? '');
  }
  return '';
}

/** صورة مشاركة خفيفة (JPEG عبر مُحسّن Next) — واتساب يتجاهل الصور الثقيلة */
function shareImage(url: string) {
  return `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=75`;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isEn = (await getLocale()) === 'en';
  try {
    const car = await getCar(id);
    const title = `${String(car.title ?? '')} — ${isEn ? 'Qazan Motors' : 'قازان موتورز'}`;
    const price = Number(car.cashPrice ?? 0);
    const sold = car.status === 'sold';
    const description = [
      isEn ? `Year ${car.year}` : `موديل ${car.year}`,
      `${isEn ? 'Mileage' : 'الممشى'} ${formatMileage(Number(car.mileage ?? 0), isEn, Boolean(car.zeroKm))}`,
      sold
        ? isEn ? 'Sold' : 'مباعة'
        : price > 0
          ? `${price.toLocaleString('en-US')} ${isEn ? 'JOD' : 'دينار'}`
          : isEn ? 'Price on request' : 'السعر عند الاستفسار',
      isEn ? 'Photos, specs & viewing booking' : 'الصور والمواصفات وحجز معاينة',
    ].join(' · ');
    const images = (car.images as Array<{ url: string; isCover?: boolean }> | undefined) ?? [];
    const cover = (images.find((i) => i.isCover) ?? images[0])?.url;
    const path = `${isEn ? '/en' : ''}/inventory/${id}`;
    return {
      title,
      description,
      alternates: { canonical: path },
      openGraph: {
        type: 'website',
        siteName: isEn ? 'Qazan Motors' : 'قازان موتورز',
        locale: isEn ? 'en_US' : 'ar_JO',
        url: path,
        title,
        description,
        ...(cover && { images: [{ url: shareImage(cover), width: 1200, alt: title }] }),
      },
      twitter: { card: 'summary_large_image', title, description },
    };
  } catch {
    return { title: 'Car — Qazan Motors' };
  }
}

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const isEn = locale === 'en';
  const copy = (en: unknown, ar: unknown) =>
    (isEn && typeof en === 'string' && en.trim()) ||
    localizeCarCopy((ar as string) || undefined, isEn) ||
    undefined;

  let raw: Record<string, unknown>;
  try {
    raw = await getCar(id);
  } catch {
    notFound();
  }

  const cashPrice = Number(raw.cashPrice ?? 0);
  const [bundlePlates, actionFeatures, catalog, relatedPool] = await Promise.all([
    getBundlePlates(cashPrice),
    getSiteActionFeatures(),
    getCatalogVisibility(),
    getCars({ limit: '24', status: 'available' }).catch(() => null),
  ]);
  const siteActions = { ...actionFeatures, financing: actionFeatures.financing && catalog.financing };

  const images = ((raw.images as Array<{
    url: string;
    isCover: boolean;
    sortOrder?: number;
    colorName?: string | null;
  }>) ?? [])
    .filter((i) => Boolean(i?.url))
    .slice()
    .sort((a, b) => {
      if (a.isCover && !b.isCover) return -1;
      if (!a.isCover && b.isCover) return 1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });

  const galleriesByColorRaw =
    (raw.galleriesByColor as Record<string, string[]> | undefined) ??
    (() => {
      const map: Record<string, string[]> = {};
      for (const img of images) {
        const key = img.colorName?.trim();
        if (!key || key === '__interior__') continue;
        if (!map[key]) map[key] = [];
        map[key].push(img.url);
      }
      return map;
    })();

  const interiorsByColorRaw =
    (raw.interiorsByColor as Record<string, string[]> | undefined) ??
    (() => {
      const map: Record<string, string[]> = {};
      for (const img of images) {
        const key = img.colorName?.trim();
        if (!key?.startsWith('__interior__:')) continue;
        const exterior = key.slice('__interior__:'.length);
        if (!exterior) continue;
        if (!map[exterior]) map[exterior] = [];
        map[exterior].push(img.url);
      }
      return map;
    })();

  const interiorByExteriorRaw =
    (raw.interiorByExterior as Record<string, string> | undefined) ?? {};

  const defaultGallery =
    (raw.defaultGallery as string[] | undefined) ??
    images
      .filter((i) => {
        const key = i.colorName?.trim();
        return !key || key === '__default__';
      })
      .map((i) => i.url);

  const gallery = images.map((i) => i.url);
  const cover = images.find((i) => i.isCover)?.url ?? gallery[0] ?? '';

  const car: InventoryCarView = {
    id: String(raw.id),
    title: String(raw.title ?? ''),
    internalCode: (raw.internalCode as string) ?? null,
    year: Number(raw.year),
    mileage: Number(raw.mileage ?? 0),
    zeroKm: Boolean(raw.zeroKm),
    cashPrice: Number(raw.cashPrice ?? 0),
    currency: String(raw.currency ?? 'JOD'),
    monthlyInstallment:
      raw.monthlyInstallment != null ? Number(raw.monthlyInstallment) : null,
    downPayment: raw.downPayment != null ? Number(raw.downPayment) : null,
    financingMonths: raw.financingMonths != null ? Number(raw.financingMonths) : null,
    fuelType: String(raw.fuelType ?? ''),
    transmission: String(raw.transmission ?? ''),
    bodyType: String(raw.bodyType ?? ''),
    engine: localizeCarCopy((raw.engine as string) ?? null, isEn) || null,
    wheelSize: localizeCarCopy((raw.wheelSize as string) ?? null, isEn) || null,
    colorExterior: localizeCarCopy((raw.colorExterior as string) ?? null, isEn) || null,
    colorInterior: localizeCarCopy((raw.colorInterior as string) ?? null, isEn) || null,
    availableColors: Array.isArray(raw.availableColors)
      ? (raw.availableColors as string[])
          .map((c) => localizeCarCopy(c, isEn))
          .filter(Boolean)
      : undefined,
    galleriesByColor: Object.fromEntries(
      Object.entries(galleriesByColorRaw).map(([k, urls]) => [
        localizeCarCopy(k, isEn) || k,
        urls,
      ]),
    ),
    interiorsByColor: Object.fromEntries(
      Object.entries(interiorsByColorRaw).map(([k, urls]) => [
        localizeCarCopy(k, isEn) || k,
        urls,
      ]),
    ),
    interiorByExterior: Object.fromEntries(
      Object.entries(interiorByExteriorRaw).map(([ext, int]) => [
        localizeCarCopy(ext, isEn) || ext,
        localizeCarCopy(int, isEn) || int,
      ]),
    ),
    colorVariants: Array.isArray(raw.colorVariants)
      ? (
          raw.colorVariants as Array<{
            id: string;
            colorExterior: string | null;
            colorInterior: string | null;
            cover?: string | null;
          }>
        ).map((v) => ({
          id: v.id,
          colorExterior: localizeCarCopy(v.colorExterior, isEn) || v.colorExterior,
          colorInterior: localizeCarCopy(v.colorInterior, isEn) || v.colorInterior,
          cover: v.cover ?? null,
        }))
      : undefined,
    defaultGallery,
    bundleActive: Boolean(raw.bundleActive),
    bundlePlateId: (raw.bundlePlateId as string) ?? null,
    bundlePlateNumber: (raw.bundlePlateNumber as string) ?? null,
    bundlePlatePrice:
      raw.bundlePlatePrice != null ? Number(raw.bundlePlatePrice) : null,
    bundlePrice: raw.bundlePrice != null ? Number(raw.bundlePrice) : null,
    showroomService: parseShowroomService(raw.showroomService),
    bundlePlates: (catalog.plates && !raw.showroomService ? bundlePlates : []).map((p) => ({
      id: p.id,
      number: p.number,
      price: Number(p.price),
      discountType: p.discountType === 'fixed' ? 'fixed' : 'percent',
      discountValue: Number(p.discountValue ?? 0),
      discountAmount: Number(p.discountAmount ?? 0),
      currency: p.currency || 'JOD',
    })),
    customsStatus: raw.customsStatus === 'free' ? 'free' : 'cleared',
    insuranceOffers: Array.isArray(raw.insuranceOffers)
      ? (
          raw.insuranceOffers as Array<{
            companyId: string;
            slug: string;
            nameAr: string;
            nameEn: string;
            logoUrl: string;
            website?: string | null;
            price: number;
          }>
        ).map((o) => ({
          companyId: o.companyId,
          slug: o.slug,
          nameAr: o.nameAr,
          nameEn: o.nameEn,
          logoUrl: o.logoUrl,
          website: o.website ?? null,
          detailsThirdParty:
            (o as { detailsThirdParty?: string | null }).detailsThirdParty ?? null,
          detailsThirdPartyEn:
            (o as { detailsThirdPartyEn?: string | null }).detailsThirdPartyEn ?? null,
          detailsComprehensive:
            (o as { detailsComprehensive?: string | null }).detailsComprehensive ?? null,
          detailsComprehensiveEn:
            (o as { detailsComprehensiveEn?: string | null }).detailsComprehensiveEn ??
            null,
          price: Number(o.price),
          thirdPartyPrice: Number(
            (o as { thirdPartyPrice?: number }).thirdPartyPrice ?? o.price ?? 0,
          ),
          comprehensivePrice: Number(
            (o as { comprehensivePrice?: number }).comprehensivePrice ?? 0,
          ),
        }))
      : [],
    inspectionOffers: Array.isArray(raw.inspectionOffers)
      ? (
          raw.inspectionOffers as Array<{
            providerId: string;
            slug: string;
            nameAr: string;
            nameEn: string;
            logoUrl: string;
            website?: string | null;
            description?: string | null;
            descriptionEn?: string | null;
            details?: string | null;
            detailsEn?: string | null;
            price: number;
          }>
        ).map((o) => ({
          providerId: o.providerId,
          slug: o.slug,
          nameAr: o.nameAr,
          nameEn: o.nameEn,
          logoUrl: o.logoUrl,
          website: o.website ?? null,
          description: o.description ?? null,
          descriptionEn: o.descriptionEn ?? null,
          details: o.details ?? null,
          detailsEn: o.detailsEn ?? null,
          price: Number(o.price),
        }))
      : [],
    warrantyOffers: Array.isArray(raw.warrantyOffers)
      ? (
          raw.warrantyOffers as Array<{
            companyId: string;
            slug: string;
            nameAr: string;
            nameEn: string;
            logoUrl: string;
            website?: string | null;
            description?: string | null;
            descriptionEn?: string | null;
            details?: string | null;
            detailsEn?: string | null;
            price: number;
          }>
        ).map((o) => ({
          companyId: o.companyId,
          slug: o.slug,
          nameAr: o.nameAr,
          nameEn: o.nameEn,
          logoUrl: o.logoUrl,
          website: o.website ?? null,
          description: o.description ?? null,
          descriptionEn: o.descriptionEn ?? null,
          details: o.details ?? null,
          detailsEn: o.detailsEn ?? null,
          price: Number(o.price),
        }))
      : [],
    warranty: localizeCarCopy((raw.warranty as string) ?? null, isEn) || null,
    extras: parseCarExtras(raw),
    status: String(raw.status ?? 'available'),
    vin: (raw.vin as string) ?? null,
    plateNumber: (raw.plateNumber as string) ?? null,
    make: nameOf(raw.make),
    model: nameOf(raw.model),
    trim:
      nameOf(raw.trim) && nameOf(raw.trim).toLowerCase() !== nameOf(raw.model).toLowerCase()
        ? nameOf(raw.trim)
        : null,
    cover,
    gallery,
    badge: localizeCarCopy((raw.badge as string) || undefined, isEn) || undefined,
    headline: stripInstallmentClaims(copy(raw.headlineEn, raw.headline)),
    summary: stripInstallmentClaims(copy(raw.summaryEn, raw.summary)),
    highlights: Array.isArray(raw.highlights)
      ? (raw.highlights as string[])
          .map((h, i) => copy((raw.highlightsEn as string[] | undefined)?.[i], h))
          .filter((h): h is string => Boolean(h) && !isInstallmentClaim(h as string))
      : undefined,
    specTable: Array.isArray(raw.specs)
      ? (raw.specs as Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>).map(
          (s) => ({
            label: localizeSpecLabel(s.label, s.labelEn, isEn),
            value: localizeSpecValue(s.value, s.valueEn, isEn),
          }),
        )
      : undefined,
    video: (raw.videoUrl as string) || undefined,
    notes: raw.publicNotes
      ? (isEn && raw.publicNotesEn ? String(raw.publicNotesEn) : String(raw.publicNotes))
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => l && !/معرض الحدائق|0772267028|hada[ei]?q/i.test(l) && !isInstallmentClaim(l))
          .map((l) => localizeCarCopy(l, isEn))
          .filter(Boolean)
      : undefined,
    location: (() => {
      const b = raw.branch as
        | {
            name?: string;
            logoUrl?: string | null;
            address?: string | null;
            phone?: string | null;
            workingHours?: string | null;
            mapUrl?: string | null;
          }
        | null
        | undefined;
      if (!b?.name) {
        return {
          name: isEn ? 'Qazan Motors' : 'قازان موتورز',
          logoUrl: null,
          address: isEn ? SITE.addressEn : SITE.address,
          phone: SITE.phone,
          workingHours: isEn ? SITE.hoursEn : SITE.hours,
          mapUrl: SITE.mapsUrl,
        };
      }
      return {
        name: localizePlaceCopy(b.name, isEn),
        logoUrl: b.logoUrl ?? null,
        address: localizePlaceCopy(b.address ?? null, isEn) || null,
        phone: b.phone ?? null,
        workingHours: localizeWorkingHours(b.workingHours ?? null, isEn) || null,
        mapUrl: b.mapUrl ?? null,
      };
    })(),
  };

  const relatedCars = pickRelatedCars(
    {
      id: car.id,
      cashPrice: car.cashPrice,
      make: car.make,
      bodyType: car.bodyType,
    },
    (relatedPool?.data ?? [])
      // تحت سيارة PRO لا نعرض إعلاناً مجانياً لنفس المعرض، لأن فيه رقمه
      .filter(
        (c) =>
          raw.showroomService !== 'pro' ||
          c.showroomService !== 'free' ||
          c.branch?.id !== (raw.branch as { id?: string } | null)?.id,
      )
      .map((c) => ({
        id: c.id,
        title: c.title,
        year: c.year,
        mileage: c.mileage,
        zeroKm: c.zeroKm,
        cashPrice: c.cashPrice,
        currency: c.currency,
        monthlyInstallment: c.monthlyInstallment,
        cover: c.cover,
        status: c.status,
        make: c.make,
        bodyType: '',
        branch: c.branch
          ? {
              name: c.branch.name,
              address: c.branch.address ?? null,
              phone: c.branch.phone ?? null,
            }
          : null,
        showroomService: c.showroomService ?? null,
      })),
    4,
  );

  return (
    <InventoryCarDetail
      car={car}
      isEn={isEn}
      siteActions={siteActions}
      relatedCars={relatedCars}
    />
  );
}
