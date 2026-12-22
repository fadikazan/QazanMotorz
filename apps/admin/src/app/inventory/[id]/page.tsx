'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import { ZeroKmToggle } from '@/components/zero-km-toggle';
import { AdminShell } from '@/components/sidebar';
import { VisibilityToggle } from '@/components/visibility-toggle';
import {
  CAR_STATUS_AR,
  FUEL_AR,
  TRANS_AR,
  deleteCar,
  getCarAdmin,
  getMakes,
  getBranchesAdmin,
  isUsableImageUrl,
  replaceCarImages,
  updateCar,
  updateCarStatus,
  uploadCarImages,
  aiAssistCar,
  type BranchOption,
  type CarDetail,
  type MakeOption,
  type ShowroomService,
} from '@/lib/api';
import { linesToList, linesToSpecs, listToLines, specsToLines } from '@/lib/car-form-helpers';
import { AiAssistButton, suggestionToFormPatch } from '@/components/ai-assist-button';
import { ColorGalleriesFields } from '@/components/color-galleries-fields';
import { BundleFields } from '@/components/bundle-fields';
import { ShowroomServiceField } from '@/components/showroom-service-field';
import { CarExtrasFields, extrasFromCar, extrasPayload } from '@/components/car-extras-fields';
import { InsuranceFields, insurancePricesPayload } from '@/components/insurance-fields';
import { InspectionFields, inspectionPricesPayload } from '@/components/inspection-fields';
import { WarrantyFields, warrantyPricesPayload } from '@/components/warranty-fields';
import {
  DEFAULT_GALLERY_KEY,
  INTERIOR_GALLERY_KEY,
  flattenColorGalleries,
  groupImagesByColor,
} from '@/lib/color-galleries';

const BODY_AR: Record<string, string> = {
  sedan: 'سيدان',
  suv: 'SUV',
  hatchback: 'هاتشباك',
  coupe: 'كوبيه',
  pickup: 'بيك أب',
  van: 'فان',
  other: 'أخرى',
};

export default function CarFilePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? '');

  const [car, setCar] = useState<CarDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [makes, setMakes] = useState<MakeOption[]>([]);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHint, setAiHint] = useState('');
  const [togglingVisibility, setTogglingVisibility] = useState(false);
  const [form, setForm] = useState({
    branchId: '',
    showroomService: '' as ShowroomService | '',
    makeId: '',
    modelId: '',
    trimName: '',
    year: new Date().getFullYear(),
    mileage: 0,
    zeroKm: false,
    cashPrice: 0,
    monthlyInstallment: 0,
    downPayment: 0,
    financingMonths: 48,
    colorExterior: '',
    colorInterior: '',
    availableColors: [] as string[],
    interiorByExterior: {} as Record<string, string>,
    bundleActive: false,
    bundlePlateId: '',
    bundlePlateNumber: '',
    bundlePlatePrice: 0,
    bundlePrice: 0,
    customsStatus: 'cleared' as 'free' | 'cleared',
    insurancePriceByCompany: {} as Record<
      string,
      { thirdParty: string; comprehensive: string }
    >,
    inspectionPriceByProvider: {} as Record<string, string>,
    warrantyPriceByCompany: {} as Record<string, string>,
    fuelType: 'electric',
    transmission: 'auto',
    bodyType: 'suv',
    engine: '',
    wheelSize: '',
    warranty: '',
    plateNumber: '',
    vin: '',
    seats: 5,
    badge: '',
    headline: '',
    summary: '',
    highlightsText: '',
    specsText: '',
    videoUrl: '',
    publicNotes: '',
    internalNotes: '',
    urlsByColor: { [DEFAULT_GALLERY_KEY]: [] } as Record<string, string[]>,
    coverUrl: '',
    publish: true,
    extras: extrasFromCar({}),
  });

  const models = useMemo(
    () => makes.find((m) => m.id === form.makeId)?.models ?? [],
    [makes, form.makeId],
  );

  async function loadCar() {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const d = await getCarAdmin(id);
      setCar(d);
      const makeId = typeof d.make === 'object' && d.make ? d.make.id : '';
      const modelId = typeof d.model === 'object' && d.model ? d.model.id : '';
      const trimName =
        typeof d.trim === 'object' && d.trim ? d.trim.name : typeof d.trim === 'string' ? d.trim : '';
      const grouped = groupImagesByColor(d.images ?? []);
      setForm((f) => ({
        ...f,
        branchId: d.branch?.id || f.branchId,
        showroomService: d.showroomService ?? '',
        makeId: makeId || f.makeId,
        modelId: modelId || f.modelId,
        trimName,
        year: d.year,
        mileage: d.mileage,
        zeroKm: Boolean(d.zeroKm),
        cashPrice: d.cashPrice,
        monthlyInstallment: d.monthlyInstallment ?? 0,
        downPayment: d.downPayment ?? 0,
        financingMonths: d.financingMonths ?? 48,
        colorExterior: d.colorExterior ?? '',
        colorInterior: d.colorInterior ?? '',
        availableColors:
          d.availableColors?.length
            ? d.availableColors.filter((c) => c && !c.startsWith('__'))
            : d.colorExterior
              ? [d.colorExterior]
              : [],
        interiorByExterior: d.interiorByExterior ?? {},
        bundleActive: Boolean(d.bundleActive),
        bundlePlateId: d.bundlePlateId ?? '',
        bundlePlateNumber: d.bundlePlateNumber ?? '',
        bundlePlatePrice: d.bundlePlatePrice ?? 0,
        bundlePrice: d.bundlePrice ?? 0,
        customsStatus: d.customsStatus === 'free' ? 'free' : 'cleared',
        insurancePriceByCompany: Object.fromEntries(
          (d.insurancePrices ?? []).map((p) => [
            p.companyId,
            {
              thirdParty: String(p.thirdPartyPrice ?? p.price ?? ''),
              comprehensive: String(p.comprehensivePrice ?? ''),
            },
          ]),
        ),
        inspectionPriceByProvider: Object.fromEntries(
          (d.inspectionPrices ?? []).map((p) => [p.providerId, String(p.price)]),
        ),
        warrantyPriceByCompany: Object.fromEntries(
          (d.warrantyPrices ?? []).map((p) => [p.companyId, String(p.price)]),
        ),
        fuelType: d.fuelType || 'electric',
        transmission: d.transmission || 'auto',
        bodyType: d.bodyType || 'suv',
        engine: d.engine ?? '',
        wheelSize: d.wheelSize ?? '',
        warranty: d.warranty ?? '',
        plateNumber: d.plateNumber ?? '',
        vin: d.vin ?? '',
        seats: d.seats ?? 5,
        badge: d.badge ?? '',
        headline: d.headline ?? '',
        summary: d.summary ?? '',
        highlightsText: listToLines(d.highlights),
        specsText: specsToLines(d.specs),
        videoUrl: d.videoUrl ?? '',
        publicNotes: d.publicNotes ?? '',
        internalNotes: d.internalNotes ?? '',
        urlsByColor: grouped.urlsByColor,
        coverUrl: grouped.coverUrl,
        publish: d.status === 'available',
        extras: extrasFromCar(d),
      }));
    } catch {
      setCar(null);
      setError('تعذّر تحميل ملف السيارة');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCar();
    Promise.all([getMakes(), getBranchesAdmin()])
      .then(([m, b]) => {
        setMakes(m);
        setBranches(b);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function setCover(url: string) {
    if (!car) return;
    const usable = (car.images ?? []).filter((img) => isUsableImageUrl(img.url));
    if (!usable.length) return;
    try {
      const updated = await replaceCarImages(
        car.id,
        usable.map((img, i) => ({
          url: img.url,
          isCover: img.url === url,
          sortOrder: i,
          colorName: img.colorName ?? null,
        })),
      );
      setCar(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تعيين الصورة الرئيسية');
    }
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length || !car) return;
    setUploading(true);
    setUploadProgress('جاري الرفع…');
    setError('');
    try {
      const colorName = car.availableColors?.[0] ?? null;
      const res = await uploadCarImages(files, (done, total, phase) => {
        setUploadProgress(
          phase === 'compress' ? `ضغط ${done}/${total}…` : `رفع ${done}/${total}…`,
        );
      });
      const urls = res.files.map((f) => f.url);
      const existing = (car.images ?? [])
        .filter((img) => isUsableImageUrl(img.url))
        .map((img, i) => ({
          url: img.url,
          isCover: false,
          sortOrder: i,
          colorName: img.colorName ?? null,
        }));
      const added = urls.map((url, i) => ({
        url,
        isCover: existing.length === 0 && i === 0,
        sortOrder: existing.length + i,
        colorName,
      }));
      const updated = await replaceCarImages(car.id, [...existing, ...added]);
      setCar(updated);
      setUploadProgress(
        `تم رفع ${urls.length} صورة${colorName ? ` ← ${colorName}` : ''} — للتوزيع حسب اللون استخدم وضع التعديل`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الصور');
      setUploadProgress('');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(''), 3000);
    }
  }

  async function handleDelete() {
    if (!car) return;
    if (!window.confirm(`حذف السيارة من المخزون؟\n${car.title}`)) return;
    try {
      await deleteCar(car.id);
      router.push('/inventory');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحذف');
    }
  }

  async function handleStatus(status: string) {
    if (!car) return;
    try {
      await updateCarStatus(car.id, status);
      await loadCar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تحديث الحالة');
    }
  }

  async function toggleVisibility() {
    if (!car) return;
    const visibleOnSite = car.status !== 'hidden' && car.status !== 'pending';
    setTogglingVisibility(true);
    setError('');
    try {
      await updateCarStatus(car.id, visibleOnSite ? 'hidden' : 'available');
      await loadCar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تغيير الظهور على الموقع');
    } finally {
      setTogglingVisibility(false);
    }
  }

  async function runAiAssist() {
    const makeName = makes.find((m) => m.id === form.makeId)?.name;
    const modelName = models.find((m) => m.id === form.modelId)?.name;
    if (!makeName || !modelName) {
      setError('اختر الماركة والموديل أولاً ثم اضغط مساعدة AI');
      return;
    }
    setAiLoading(true);
    setAiHint('');
    setError('');
    try {
      const suggestion = await aiAssistCar({
        make: makeName,
        model: modelName,
        year: Number(form.year),
        trimName: form.trimName || undefined,
        fuelType: form.fuelType || undefined,
        bodyType: form.bodyType || undefined,
        engine: form.engine || undefined,
        colorExterior: form.colorExterior || undefined,
        mileage: Number(form.mileage) || 0,
        cashPrice: Number(form.cashPrice) || undefined,
      });
      setForm((f) => ({ ...f, ...suggestionToFormPatch(suggestion) }));
      setAiHint(
        suggestion.source === 'oem'
          ? `مواصفات من الشركة المصنّعة${suggestion.oemSource ? `: ${suggestion.oemSource}` : ''} — راجع قبل الحفظ`
          : suggestion.source === 'openai'
            ? 'تم التحقق عبر AI مع قيد بيانات المصنّع — راجع قبل الحفظ'
            : 'لا مواصفات مصنّع مؤكدة لهذا الموديل — عبّئ الأرقام من الكتالوج الرسمي فقط',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشلت مساعدة AI');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!car) return;
    setSaving(true);
    setError('');
    try {
      await updateCar(car.id, {
        branchId: form.branchId,
        showroomService: form.showroomService || null,
        makeId: form.makeId,
        modelId: form.modelId,
        trimName: form.trimName || undefined,
        year: Number(form.year),
        mileage: Number(form.mileage),
        zeroKm: Number(form.mileage) === 0 && form.zeroKm,
        cashPrice: Number(form.cashPrice),
        monthlyInstallment: Number(form.monthlyInstallment) || undefined,
        downPayment: Number(form.downPayment) || undefined,
        financingMonths: Number(form.financingMonths) || undefined,
        colorExterior: form.availableColors[0] || form.colorExterior || undefined,
        colorInterior:
          (form.availableColors[0]
            ? form.interiorByExterior[form.availableColors[0]]
            : undefined) ||
          form.colorInterior ||
          undefined,
        availableColors: form.availableColors,
        interiorByExterior: form.interiorByExterior,
        bundleActive: form.bundleActive && Boolean(form.bundlePlateId),
        bundlePlateId: form.bundleActive ? form.bundlePlateId || null : null,
        bundlePlateNumber: form.bundleActive ? form.bundlePlateNumber || null : null,
        bundlePlatePrice: form.bundleActive ? Number(form.bundlePlatePrice) || null : null,
        bundlePrice: form.bundleActive ? Number(form.bundlePrice) || null : null,
        customsStatus: form.customsStatus,
        insurancePrices: insurancePricesPayload(
          form.customsStatus,
          form.insurancePriceByCompany,
        ),
        inspectionPrices: inspectionPricesPayload(form.inspectionPriceByProvider),
        warrantyPrices: warrantyPricesPayload(
          form.customsStatus,
          form.warrantyPriceByCompany,
        ),
        fuelType: form.fuelType,
        transmission: form.transmission,
        bodyType: form.bodyType,
        engine: form.engine || undefined,
        wheelSize: form.wheelSize || undefined,
        warranty: form.warranty || undefined,
        plateNumber: form.plateNumber || undefined,
        vin: form.vin || undefined,
        seats: Number(form.seats) || undefined,
        badge: form.badge || undefined,
        headline: form.headline || undefined,
        summary: form.summary || undefined,
        highlights: linesToList(form.highlightsText),
        specs: linesToSpecs(form.specsText),
        videoUrl: form.videoUrl || undefined,
        publicNotes: form.publicNotes || undefined,
        internalNotes: form.internalNotes || undefined,
        publish: form.publish,
        ...extrasPayload(form.extras),
        images: (() => {
          const flat = flattenColorGalleries(
            form.urlsByColor,
            form.coverUrl,
            form.availableColors,
          );
          return flat.length ? flat : undefined;
        })(),
      });
      setEditing(false);
      await loadCar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ');
    } finally {
      setSaving(false);
    }
  }

  const cover =
    (car?.images ?? []).find((i) => i.isCover && isUsableImageUrl(i.url))?.url ||
    (car?.images ?? []).find((i) => isUsableImageUrl(i.url))?.url;

  return (
    <AdminShell
      title={car ? `ملف: ${car.title}` : 'ملف السيارة'}
      actions={
        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"
        >
          <ArrowRight className="h-4 w-4" />
          رجوع للمخزون
        </Link>
      }
    >
      {loading && <p className="text-slate-500">جاري فتح الملف…</p>}
      {error && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </p>
      )}

      {!loading && !car && (
        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
          السيارة غير موجودة أو حُذفت.
          <div className="mt-4">
            <Link href="/inventory" className="text-primary underline">
              العودة للمخزون
            </Link>
          </div>
        </div>
      )}

      {car && !editing && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border bg-white p-5 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                ملف السيارة
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{car.title}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {car.internalCode}
                {car.branch?.name ? ` · ${car.branch.name}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  car.status === 'sold'
                    ? 'bg-slate-800 text-white'
                    : car.status === 'reserved'
                      ? 'bg-amber-100 text-amber-800'
                      : car.status === 'available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                }`}
              >
                {CAR_STATUS_AR[car.status] ?? car.status}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  car.customsStatus === 'free'
                    ? 'bg-teal-100 text-teal-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {car.customsStatus === 'free' ? 'حرة' : 'مجمركة'}
              </span>
              <a
                href={`http://localhost:3000/ar/inventory/${car.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                عرض على الموقع
              </a>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white"
              >
                تعديل الملف
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                حذف
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <VisibilityToggle
              visible={car.status !== 'hidden' && car.status !== 'pending'}
              busy={togglingVisibility}
              onToggle={() => void toggleVisibility()}
            />
            {car.status !== 'available' && car.status !== 'hidden' && (
              <button
                type="button"
                onClick={() => void handleStatus('available')}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                نشر / إتاحة
              </button>
            )}
            {car.status === 'available' && (
              <button
                type="button"
                onClick={() => void handleStatus('reserved')}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
              >
                تحويل إلى محجوزة
              </button>
            )}
            {car.status !== 'sold' && (
              <button
                type="button"
                onClick={() => void handleStatus('sold')}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
              >
                تسجيل كمباعة
              </button>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 text-sm text-slate-400">
                  بدون صورة
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-bold text-slate-800">الهوية</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <DetailRow
                    label="الماركة"
                    value={
                      typeof car.make === 'object' && car.make
                        ? car.make.name
                        : String(car.make ?? '—')
                    }
                  />
                  <DetailRow
                    label="الموديل"
                    value={
                      typeof car.model === 'object' && car.model
                        ? car.model.name
                        : String(car.model ?? '—')
                    }
                  />
                  <DetailRow
                    label="الفئة"
                    value={
                      typeof car.trim === 'object' && car.trim
                        ? car.trim.name
                        : typeof car.trim === 'string'
                          ? car.trim
                          : '—'
                    }
                  />
                  <DetailRow label="السنة" value={String(car.year)} />
                  <DetailRow label="المقاعد" value={car.seats != null ? String(car.seats) : '—'} />
                  <DetailRow label="رمز المخزون" value={car.internalCode || '—'} />
                  <DetailRow label="VIN" value={car.vin || '—'} />
                  <DetailRow label="اللوحة" value={car.plateNumber || '—'} />
                  <DetailRow label="الفرع" value={car.branch?.name || '—'} />
                  {car.showroomService && (
                    <DetailRow
                      label="خدمة المعرض"
                      value={car.showroomService === 'free' ? 'إعلان مجاني' : 'PRO'}
                    />
                  )}
                  <DetailRow
                    label="الهيكل"
                    value={BODY_AR[car.bodyType ?? ''] ?? car.bodyType ?? '—'}
                  />
                </div>
              </section>

              <section className="rounded-2xl border bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-bold text-slate-800">التسعير</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <DetailRow
                    label="السعر كاش"
                    value={`${Number(car.cashPrice).toLocaleString('en-US')} ${car.currency}`}
                  />
                  <DetailRow
                    label="الدفعة الأولى"
                    value={
                      car.downPayment != null
                        ? `${Number(car.downPayment).toLocaleString('en-US')} ${car.currency}`
                        : '—'
                    }
                  />
                  <DetailRow
                    label="مدة التمويل"
                    value={car.financingMonths != null ? `${car.financingMonths} شهر` : '—'}
                  />
                  <DetailRow
                    label="قسط شهري"
                    value={
                      car.monthlyInstallment != null
                        ? `${Number(car.monthlyInstallment).toLocaleString('en-US')} ${car.currency}`
                        : '—'
                    }
                  />
                </div>
              </section>
            </div>
          </div>

          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-slate-800">المواصفات الفنية</h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <DetailRow label="العداد" value={car.mileage > 0 || car.zeroKm ? `${car.mileage.toLocaleString('en-US')} km` : 'غير محدد'} />
              <DetailRow label="الوقود" value={FUEL_AR[car.fuelType] ?? car.fuelType} />
              <DetailRow
                label="ناقل الحركة"
                value={TRANS_AR[car.transmission] ?? car.transmission}
              />
              <DetailRow label="المحرك" value={car.engine || '—'} />
              <DetailRow label="قياس الجنط" value={car.wheelSize || '—'} />
              <DetailRow
                label="الألوان المتوفرة"
                value={
                  (car.availableColors?.length
                    ? car.availableColors
                    : car.colorExterior
                      ? [car.colorExterior]
                      : []
                  ).join(' · ') || '—'
                }
              />
              <DetailRow
                label="الداخلي حسب اللون"
                value={
                  car.interiorByExterior && Object.keys(car.interiorByExterior).length
                    ? Object.entries(car.interiorByExterior)
                        .map(([ext, int]) => `${ext} ← ${int}`)
                        .join(' · ')
                    : car.colorInterior || '—'
                }
              />
              <DetailRow
                label="باقة رقم + سيارة"
                value={
                  car.bundleActive && car.bundlePlateNumber
                    ? `${car.bundlePlateNumber} — سعر الباقة ${Number(car.bundlePrice ?? 0).toLocaleString('en-US')} ${car.currency}`
                    : 'غير مفعّلة'
                }
              />
              <DetailRow label="الضمان" value={car.warranty || '—'} />
            </div>
          </section>

          {(car.badge ||
            car.headline ||
            car.summary ||
            (car.highlights && car.highlights.length > 0) ||
            (car.specs && car.specs.length > 0) ||
            car.publicNotes ||
            car.videoUrl) && (
            <section className="rounded-2xl border bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-800">محتوى المعرض</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {car.badge && <DetailRow label="الشارة" value={car.badge} />}
                {car.videoUrl && <DetailRow label="فيديو" value={car.videoUrl} />}
                {car.headline && (
                  <div className="sm:col-span-2">
                    <DetailRow label="العنوان التسويقي" value={car.headline} />
                  </div>
                )}
                {car.summary && (
                  <div className="sm:col-span-2">
                    <DetailRow label="الوصف" value={car.summary} />
                  </div>
                )}
                {!!car.highlights?.length && (
                  <div className="sm:col-span-2 rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-[11px] text-slate-400">المميزات</p>
                    <ul className="mt-1 list-inside list-disc text-sm font-semibold text-slate-900">
                      {car.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {!!car.specs?.length && (
                  <div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
                    {car.specs.map((s) => (
                      <DetailRow key={`${s.label}-${s.value}`} label={s.label} value={s.value} />
                    ))}
                  </div>
                )}
                {car.publicNotes && (
                  <div className="sm:col-span-2">
                    <DetailRow label="ملاحظات الزائر" value={car.publicNotes} />
                  </div>
                )}
              </div>
            </section>
          )}

          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800">معرض الصور حسب اللون</h3>
              <p className="text-xs text-slate-500">اضغط لتعيين الرئيسية · عدّل من وضع التعديل لرفع صور لكل لون</p>
            </div>
            {(car.images ?? []).some((img) => isUsableImageUrl(img.url)) ? (
              <div className="space-y-4">
                {Object.entries(
                  (car.images ?? [])
                    .filter((img) => isUsableImageUrl(img.url))
                    .reduce<
                      Record<
                        string,
                        Array<{ id: string; url: string; isCover: boolean; colorName?: string | null }>
                      >
                    >((acc, img) => {
                      const raw = img.colorName?.trim();
                      const key =
                        !raw
                          ? 'عام'
                          : raw === INTERIOR_GALLERY_KEY
                            ? 'مقصورة (قديمة)'
                            : raw.startsWith('__interior__:')
                              ? `مقصورة · ${raw.slice('__interior__:'.length)}`
                              : raw;
                      if (!acc[key]) acc[key] = [];
                      acc[key]!.push(img);
                      return acc;
                    }, {}),
                ).map(([color, imgs]) => (
                  <div key={color}>
                    <p className="mb-2 text-xs font-bold text-slate-600">{color}</p>
                    <div className="grid max-h-48 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
                      {(imgs ?? []).map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => void setCover(img.url)}
                          className={`relative overflow-hidden rounded-lg ring-2 transition ${
                            img.isCover ? 'ring-primary' : 'ring-transparent hover:ring-slate-300'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img.url} alt="" className="aspect-video w-full object-cover" />
                          {img.isCover && (
                            <span className="absolute start-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                              رئيسية
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                لا توجد صور. ادخل وضع التعديل وارفع صوراً لكل لون.
              </p>
            )}
            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                {uploading
                  ? uploadProgress || 'جاري الرفع…'
                  : `إضافة سريعة${car.availableColors?.[0] ? ` ← ${car.availableColors[0]}` : ''} (يفضّل وضع التعديل)`}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                className="w-full rounded-xl border border-dashed p-3"
                onChange={(e) => {
                  void handleUpload(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </section>
        </div>
      )}

      {car && editing && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">تعديل الملف</h2>
            <div className="flex flex-wrap items-center gap-2">
              <AiAssistButton
                loading={aiLoading}
                disabled={!form.makeId || !form.modelId}
                onClick={() => void runAiAssist()}
                sourceHint={aiHint}
              />
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border px-3 py-1.5 text-sm"
              >
                إلغاء
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="الفرع">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                    {b.locationLabel ? ` — ${b.locationLabel}` : b.city ? ` — ${b.city}` : ''}
                    {b.isActive === false ? ' (مخفي)' : ''}
                  </option>
                ))}
              </select>
            </Field>
            <ShowroomServiceField
              branch={branches.find((b) => b.id === form.branchId)}
              value={form.showroomService}
              onChange={(showroomService) => setForm((f) => ({ ...f, showroomService }))}
            />
            <Field label="السنة">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              />
            </Field>
            <Field label="الماركة">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.makeId}
                onChange={(e) => {
                  const makeId = e.target.value;
                  const first = makes.find((m) => m.id === makeId)?.models[0]?.id || '';
                  setForm({ ...form, makeId, modelId: first });
                }}
              >
                {makes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="الموديل">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.modelId}
                onChange={(e) => setForm({ ...form, modelId: e.target.value })}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="الفئة (Trim)">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.trimName}
                onChange={(e) => setForm({ ...form, trimName: e.target.value })}
                placeholder="Long Range / GT-Line"
              />
            </Field>
            <Field label="عدد المقاعد">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
              />
            </Field>
            <Field label="السعر كاش">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.cashPrice}
                onChange={(e) => setForm({ ...form, cashPrice: Number(e.target.value) })}
              />
            </Field>
            <Field label="القسط الشهري">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.monthlyInstallment}
                onChange={(e) => setForm({ ...form, monthlyInstallment: Number(e.target.value) })}
              />
            </Field>
            <Field label="الدفعة الأولى">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.downPayment}
                onChange={(e) => setForm({ ...form, downPayment: Number(e.target.value) })}
              />
            </Field>
            <Field label="أشهر التمويل">
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.financingMonths}
                onChange={(e) => setForm({ ...form, financingMonths: Number(e.target.value) })}
              />
            </Field>
            <Field label="العداد (km)">
              <input
                type="number"
                required
                min={0}
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })}
              />
              {Number(form.mileage) === 0 && (
                <ZeroKmToggle checked={form.zeroKm} onChange={(zeroKm) => setForm({ ...form, zeroKm })} />
              )}
            </Field>
            <Field label="الوقود">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.fuelType}
                onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
              >
                <option value="electric">كهرباء</option>
                <option value="hybrid">هايبرد</option>
                <option value="petrol">بنزين</option>
                <option value="diesel">ديزل</option>
              </select>
            </Field>
            <Field label="ناقل الحركة">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.transmission}
                onChange={(e) => setForm({ ...form, transmission: e.target.value })}
              >
                <option value="auto">أوتوماتيك</option>
                <option value="manual">عادي</option>
                <option value="cvt">CVT</option>
              </select>
            </Field>
            <Field label="نوع الهيكل">
              <select
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.bodyType}
                onChange={(e) => setForm({ ...form, bodyType: e.target.value })}
              >
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="hatchback">Hatchback</option>
                <option value="coupe">Coupe</option>
                <option value="pickup">Pickup</option>
                <option value="van">Van</option>
              </select>
            </Field>
            <Field label="المحرك / البطارية">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.engine}
                onChange={(e) => setForm({ ...form, engine: e.target.value })}
              />
            </Field>
            <Field label="قياس الجنط">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                placeholder="مثال: 18 إنش"
                value={form.wheelSize}
                onChange={(e) => setForm({ ...form, wheelSize: e.target.value })}
              />
            </Field>
            <Field label="الضمان">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.warranty}
                onChange={(e) => setForm({ ...form, warranty: e.target.value })}
              />
            </Field>
            <ColorGalleriesFields
              availableColors={form.availableColors}
              urlsByColor={form.urlsByColor}
              coverUrl={form.coverUrl}
              colorInterior={form.colorInterior}
              interiorByExterior={form.interiorByExterior}
              onChange={(patch) =>
                setForm({
                  ...form,
                  ...patch,
                  colorExterior:
                    patch.availableColors?.[0] ??
                    patch.colorExterior ??
                    form.availableColors[0] ??
                    form.colorExterior,
                })
              }
            />
            <BundleFields
              form={{
                bundleActive: form.bundleActive,
                bundlePlateId: form.bundlePlateId,
                bundlePlateNumber: form.bundlePlateNumber,
                bundlePlatePrice: form.bundlePlatePrice,
                bundlePrice: form.bundlePrice,
              }}
              cashPrice={Number(form.cashPrice) || 0}
              onChange={(patch) => setForm({ ...form, ...patch })}
            />
            <InsuranceFields
              form={{
                customsStatus: form.customsStatus,
                insurancePriceByCompany: form.insurancePriceByCompany,
              }}
              onChange={(patch) => setForm({ ...form, ...patch })}
            />
            <InspectionFields
              form={{
                inspectionPriceByProvider: form.inspectionPriceByProvider,
              }}
              onChange={(patch) => setForm({ ...form, ...patch })}
            />
            <WarrantyFields
              form={{
                customsStatus: form.customsStatus,
                warrantyPriceByCompany: form.warrantyPriceByCompany,
              }}
              onChange={(patch) => setForm({ ...form, ...patch })}
            />
            <CarExtrasFields
              value={form.extras}
              fuelType={form.fuelType}
              onChange={(extras) => setForm({ ...form, extras })}
            />
            <Field label="رقم اللوحة">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.plateNumber}
                onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
              />
            </Field>
            <Field label="VIN / الشاصي">
              <input
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.vin}
                onChange={(e) => setForm({ ...form, vin: e.target.value })}
              />
            </Field>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <h3 className="mb-3 text-sm font-bold text-slate-800">محتوى المعرض</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="الشارة">
                <input
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
              </Field>
              <Field label="رابط فيديو">
                <input
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="العنوان التسويقي">
                  <input
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="الوصف المختصر">
                  <textarea
                    rows={3}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="المميزات (سطر لكل ميزة)">
                <textarea
                  rows={4}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                />
              </Field>
              <Field label="المواصفات (اسم|قيمة)">
                <textarea
                  rows={4}
                  className="w-full rounded-xl border px-3 py-2 font-mono text-xs"
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="ملاحظات للزائر">
                  <textarea
                    rows={2}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    value={form.publicNotes}
                    onChange={(e) => setForm({ ...form, publicNotes: e.target.value })}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="ملاحظات داخلية">
                  <textarea
                    rows={2}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    value={form.internalNotes}
                    onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.publish}
              onChange={(e) => setForm({ ...form, publish: e.target.checked })}
            />
            نشر كمتاحة على الموقع
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ…' : 'حفظ التعديلات'}
            </button>
          </div>
        </form>
      )}
    </AdminShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="font-semibold text-slate-900">{value}</p>
    </div>
  );
}
