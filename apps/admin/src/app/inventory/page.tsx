'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { ZeroKmToggle } from '@/components/zero-km-toggle';
import { AdminShell } from '@/components/sidebar';
import { VisibilityToggle } from '@/components/visibility-toggle';
import {
  CAR_STATUS_AR,
  FUEL_AR,
  TRANS_AR,
  createCar,
  getCarsAdmin,
  getCatalogVisibilityAdmin,
  getBranchesAdmin,
  getMakes,
  getTenantCurrent,
  isUsableImageUrl,
  deleteCar,
  updateCarStatus,
  updateCatalogVisibilityAdmin,
  aiAssistCar,
  type BranchOption,
  type CarListItem,
  type MakeOption,
  type ShowroomService,
} from '@/lib/api';
import { linesToList, linesToSpecs } from '@/lib/car-form-helpers';
import { AiAssistButton, suggestionToFormPatch } from '@/components/ai-assist-button';
import { ColorGalleriesFields } from '@/components/color-galleries-fields';
import { BundleFields } from '@/components/bundle-fields';
import { ShowroomServiceField } from '@/components/showroom-service-field';
import { InsuranceFields, insurancePricesPayload } from '@/components/insurance-fields';
import { InspectionFields, inspectionPricesPayload } from '@/components/inspection-fields';
import { WarrantyFields, warrantyPricesPayload } from '@/components/warranty-fields';
import { DEFAULT_GALLERY_KEY, flattenColorGalleries } from '@/lib/color-galleries';

const STATUS_FILTERS = [
  { key: 'admin', label: 'الكل' },
  { key: 'available', label: 'متاحة' },
  { key: 'pending', label: 'بانتظار' },
  { key: 'reserved', label: 'محجوزة' },
  { key: 'sold', label: 'مباعة' },
  { key: 'hidden', label: 'مخفية' },
];

const emptyForm = {
  branchId: '',
  showroomService: '' as ShowroomService | '',
  makeId: '',
  modelId: '',
  trimName: '',
  year: new Date().getFullYear(),
  mileage: '' as number | '',
  zeroKm: false,
  cashPrice: 0,
  monthlyInstallment: 0,
  downPayment: 0,
  financingMonths: 48,
  colorExterior: '',
  colorInterior: '',
  availableColors: [] as string[],
  interiorByExterior: {} as Record<string, string>,
  splitByColor: true,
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
  urlsByColor: { [DEFAULT_GALLERY_KEY]: [] } as Record<string, string[]>,
  coverUrl: '' as string,
  internalNotes: '',
  publish: true,
};

export default function InventoryAdminPage() {
  const router = useRouter();
  const [cars, setCars] = useState<CarListItem[]>([]);
  const [status, setStatus] = useState('admin');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [catalogCarsVisible, setCatalogCarsVisible] = useState(true);
  const [togglingCatalog, setTogglingCatalog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [makes, setMakes] = useState<MakeOption[]>([]);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHint, setAiHint] = useState('');

  const models = useMemo(
    () => makes.find((m) => m.id === form.makeId)?.models ?? [],
    [makes, form.makeId],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [r, catalog] = await Promise.all([
        getCarsAdmin({ limit: '100', status }),
        getCatalogVisibilityAdmin().catch(() => ({ cars: true, plates: true })),
      ]);
      setCars(r.data);
      setCatalogCarsVisible(catalog.cars !== false);
    } catch {
      setCars([]);
      setError('تعذّر تحميل السيارات. تأكد من تشغيل الـ API وتسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    Promise.all([
      getMakes(),
      // الموظف بلا صلاحية الإعدادات يرى الفروع الظاهرة فقط
      getBranchesAdmin().catch(() => getTenantCurrent().then((t) => t.branches ?? [])),
    ])
      .then(([m, all]) => {
        // فروع قازان أولاً حتى لا تُنسب سيارة جديدة لمعرض شريك بالخطأ
        const list = [...all].sort((a, b) => Number(a.isPartner) - Number(b.isPartner));
        setMakes(m);
        setBranches(list);
        setForm((f) => ({
          ...f,
          branchId: f.branchId || list[0]?.id || '',
          makeId: f.makeId || m[0]?.id || '',
          modelId: f.modelId || m[0]?.models?.[0]?.id || '',
        }));
      })
      .catch(() => {});
  }, []);

  function openCreateForm() {
    setForm((f) => ({
      ...emptyForm,
      branchId: f.branchId || branches[0]?.id || '',
      makeId: f.makeId || makes[0]?.id || '',
      modelId: f.modelId || makes[0]?.models?.[0]?.id || '',
      urlsByColor: { [DEFAULT_GALLERY_KEY]: [] },
      coverUrl: '',
    }));
    setShowForm(true);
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

  async function handleDeleteCar(id: string, title: string) {
    const ok = window.confirm(`حذف السيارة نهائياً من المخزون؟\n${title}`);
    if (!ok) return;
    setError('');
    try {
      await deleteCar(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حذف السيارة');
    }
  }

  async function toggleCarVisibility(car: CarListItem) {
    const visibleOnSite = car.status !== 'hidden' && car.status !== 'pending';
    setTogglingId(car.id);
    setError('');
    try {
      await updateCarStatus(car.id, visibleOnSite ? 'hidden' : 'available');
      setCars((list) =>
        list.map((c) =>
          c.id === car.id
            ? { ...c, status: visibleOnSite ? 'hidden' : 'available' }
            : c,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تغيير الظهور على الموقع');
    } finally {
      setTogglingId(null);
    }
  }

  async function toggleCatalogCars() {
    const next = !catalogCarsVisible;
    setTogglingCatalog(true);
    setError('');
    try {
      const updated = await updateCatalogVisibilityAdmin({ cars: next });
      setCatalogCarsVisible(updated.cars !== false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إخفاء/إظهار قسم السيارات');
    } finally {
      setTogglingCatalog(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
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
        splitByColor: form.splitByColor && form.availableColors.length > 1,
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
        images: (() => {
          const flat = flattenColorGalleries(
            form.urlsByColor,
            form.coverUrl,
            form.availableColors,
          );
          return flat.length ? flat : undefined;
        })(),
      };

      const totalImages = Object.values(form.urlsByColor).flat().length;
      if (!totalImages) {
        throw new Error('ارفع صوراً لكل لون مختار على الأقل');
      }
      if (form.availableColors.length > 1) {
        for (const color of form.availableColors) {
          if (!(form.urlsByColor[color]?.length)) {
            throw new Error(`أضف صور هيكل للون «${color}» قبل الحفظ`);
          }
        }
      }
      const created = await createCar(payload);
      const variantCount =
        (created as { variantCount?: number }).variantCount ?? 1;

      setShowForm(false);
      setForm((f) => ({
        ...emptyForm,
        branchId: f.branchId,
        makeId: f.makeId,
        modelId: f.modelId,
        urlsByColor: { [DEFAULT_GALLERY_KEY]: [] },
        coverUrl: '',
      }));
      if (variantCount > 1) {
        window.alert(
          `تم إنشاء ${variantCount} إعلانات مستقلة (لون لكل إعلان) مرتبطة بنفس المجموعة.`,
        );
      }
      router.push(`/inventory/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ السيارة');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="السيارات"
      actions={
        <>
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            تحديث
          </button>
          <button
            type="button"
            onClick={() => openCreateForm()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            إضافة سيارة
          </button>
        </>
      }
    >
      {error && <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}

      <div
        className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
          catalogCarsVisible
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-slate-300 bg-slate-100'
        }`}
      >
        <div>
          <p className="text-sm font-bold text-slate-900">كل السيارات على الموقع</p>
          <p className="text-xs text-slate-500">
            إخفاء القسم بالكامل عن الزوار دون تغيير حالة كل سيارة على حدة.
          </p>
        </div>
        <VisibilityToggle
          visible={catalogCarsVisible}
          busy={togglingCatalog}
          onToggle={() => void toggleCatalogCars()}
        />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setStatus(f.key)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              status === f.key ? 'bg-primary text-white' : 'bg-white border text-slate-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cars.map((car) => (
            <article key={car.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm">
              <Link href={`/inventory/${car.id}`} className="block w-full text-right">
                <div className="relative aspect-[16/10] bg-slate-100">
                  {isUsableImageUrl(car.cover) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={car.cover!} alt={car.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center text-sm text-slate-400">
                      <span>لا توجد صورة صالحة</span>
                      <span className="text-[11px]">افتح الملف وارفع الصور</span>
                    </div>
                  )}
                  <span className="absolute start-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">
                    {CAR_STATUS_AR[car.status] ?? car.status}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-slate-900">{car.make} {car.model}</h2>
                      <p className="text-xs text-slate-500">{car.internalCode} · {car.year}</p>
                    </div>
                    <p className="text-sm font-bold text-primary">
                      {Number(car.cashPrice).toLocaleString('en-US')} {car.currency}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <SpecChip
                      label="التصنيف"
                      value={car.customsStatus === 'free' ? 'حرة' : 'مجمركة'}
                    />
                    <SpecChip label="العداد" value={car.mileage > 0 || car.zeroKm ? `${car.mileage.toLocaleString('en-US')} km` : 'غير محدد'} />
                    <SpecChip label="الوقود" value={FUEL_AR[car.fuelType] ?? car.fuelType} />
                    <SpecChip label="ناقل" value={TRANS_AR[car.transmission] ?? car.transmission} />
                    {car.monthlyInstallment != null && (
                      <SpecChip
                        label="قسط من"
                        value={`${Number(car.monthlyInstallment).toLocaleString('en-US')} ${car.currency}`}
                      />
                    )}
                  </div>
                </div>
              </Link>
              <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
                <VisibilityToggle
                  visible={car.status !== 'hidden' && car.status !== 'pending'}
                  busy={togglingId === car.id}
                  onToggle={() => void toggleCarVisibility(car)}
                />
                <Link
                  href={`/inventory/${car.id}`}
                  className="rounded-lg bg-primary/90 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  فتح الملف
                </Link>
                {car.status !== 'available' && car.status !== 'hidden' && (
                  <button
                    type="button"
                    onClick={() => updateCarStatus(car.id, 'available').then(load)}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    نشر / إتاحة
                  </button>
                )}
                {car.status === 'available' && (
                  <button
                    type="button"
                    onClick={() => updateCarStatus(car.id, 'reserved').then(load)}
                    className="rounded-lg border px-2.5 py-1 text-xs"
                  >
                    حجز
                  </button>
                )}
                {car.status !== 'sold' && (
                  <button
                    type="button"
                    onClick={() => updateCarStatus(car.id, 'sold').then(load)}
                    className="rounded-lg border px-2.5 py-1 text-xs"
                  >
                    تم البيع
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDeleteCar(car.id, car.title)}
                  className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !cars.length && (
        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
          لا توجد سيارات في هذا الفلتر. أضف سيارة جديدة بالمواصفات والصور.
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={handleSave}
            className="my-6 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">إضافة سيارة للمخزون</h2>
                <p className="mt-1 text-sm text-slate-500">
                  أدخل المواصفات الظاهرة في الموقع وارفع الصور من الجهاز. للتعديل افتح ملف السيارة.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-xl border border-violet-100 bg-violet-50/60 px-4 py-3">
              <p className="mb-2 text-sm text-violet-900">
                بعد اختيار الماركة والموديل والسنة، اضغط مساعدة AI لتعبئة الفئة، الوصف، المميزات، وجدول المواصفات.
              </p>
              <AiAssistButton
                loading={aiLoading}
                disabled={!form.makeId || !form.modelId}
                onClick={() => void runAiAssist()}
                sourceHint={aiHint}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="الفرع">
                <select
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                />
              </Field>
              <Field label="الشركة (Make)">
                <select
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.makeId}
                  onChange={(e) => {
                    const makeId = e.target.value;
                    const firstModel = makes.find((m) => m.id === makeId)?.models?.[0]?.id || '';
                    setForm({ ...form, makeId, modelId: firstModel });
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
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.trimName}
                  onChange={(e) => setForm({ ...form, trimName: e.target.value })}
                  placeholder="مثال: Long Range / GT-Line / Ultimate"
                />
              </Field>
              <Field label="عدد المقاعد">
                <input
                  type="number"
                  min={1}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.seats}
                  onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
                />
              </Field>
              <Field label="السعر النقدي (JOD) — إلزامي للنشر">
                <input
                  type="number"
                  required
                  min={form.publish ? 1 : 0}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.cashPrice}
                  onChange={(e) => setForm({ ...form, cashPrice: Number(e.target.value) })}
                />
              </Field>
              <Field label="القسط الشهري من">
                <input
                  type="number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.monthlyInstallment}
                  onChange={(e) => setForm({ ...form, monthlyInstallment: Number(e.target.value) })}
                />
              </Field>
              <Field label="الدفعة الأولى">
                <input
                  type="number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.downPayment}
                  onChange={(e) => setForm({ ...form, downPayment: Number(e.target.value) })}
                />
              </Field>
              <Field label="أشهر التمويل">
                <input
                  type="number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.financingMonths}
                  onChange={(e) => setForm({ ...form, financingMonths: Number(e.target.value) })}
                />
              </Field>
              <Field label="العداد (km)">
                <input
                  type="number"
                  required
                  min={0}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.mileage}
                  onChange={(e) =>
                    setForm({ ...form, mileage: e.target.value === '' ? '' : Number(e.target.value) })
                  }
                />
                {form.mileage === 0 && (
                  <ZeroKmToggle checked={form.zeroKm} onChange={(zeroKm) => setForm({ ...form, zeroKm })} />
                )}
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
              {form.availableColors.length > 1 && (
                <label className="sm:col-span-2 flex cursor-pointer items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={form.splitByColor}
                    onChange={(e) =>
                      setForm({ ...form, splitByColor: e.target.checked })
                    }
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-800">
                      نشر كل لون كإعلان مستقل
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      إدخال واحد → {form.availableColors.length} إعلانات في القائمة، وعند فتح أي
                      إعلان تظهر كل الألوان المتوفرة من نفس المجموعة.
                    </span>
                  </span>
                </label>
              )}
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
              <Field label="الوقود">
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.fuelType}
                  onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                >
                  {Object.entries(FUEL_AR).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="ناقل الحركة">
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.transmission}
                  onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                >
                  {Object.entries(TRANS_AR).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="نوع الهيكل">
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.engine}
                  onChange={(e) => setForm({ ...form, engine: e.target.value })}
                  placeholder="75 kWh"
                />
              </Field>
              <Field label="قياس الجنط">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.wheelSize}
                  onChange={(e) => setForm({ ...form, wheelSize: e.target.value })}
                  placeholder="مثال: 18 إنش"
                />
              </Field>
              <Field label="الضمان">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.warranty}
                  onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                />
              </Field>
              <Field label="رقم اللوحة">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.plateNumber}
                  onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
                />
              </Field>
              <Field label="VIN / الشاصي">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={form.vin}
                  onChange={(e) => setForm({ ...form, vin: e.target.value })}
                />
              </Field>
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <h3 className="mb-3 text-sm font-bold text-slate-800">محتوى المعرض (يظهر للزائر)</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="الشارة">
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="كهربائية / عرض خاص"
                  />
                </Field>
                <Field label="رابط فيديو العرض">
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://… أو /ads/…"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="العنوان التسويقي">
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      value={form.headline}
                      onChange={(e) => setForm({ ...form, headline: e.target.value })}
                      placeholder="عنوان يظهر أعلى صفحة السيارة"
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="الوصف المختصر">
                    <textarea
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      value={form.summary}
                      onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="المميزات (سطر لكل ميزة)">
                  <textarea
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={form.highlightsText}
                    onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                    placeholder={'شحن فائق السرعة\nسقف زجاجي\nADAS متقدم'}
                  />
                </Field>
                <Field label="جدول المواصفات (سطر: اسم|قيمة)">
                  <textarea
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono text-xs"
                    value={form.specsText}
                    onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                    placeholder={'المدى|~620 كم\nالبطارية|75 كيلوواط.س\nالقوة|~346 حصان\nالشحن السريع|حتى 250 كيلوواط\nالدفع|خلفي'}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="ملاحظات للزائر">
                    <textarea
                      rows={2}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      value={form.publicNotes}
                      onChange={(e) => setForm({ ...form, publicNotes: e.target.value })}
                      placeholder="تظهر في صفحة السيارة للزائر"
                    />
                  </Field>
                </div>
              </div>
            </div>

            <Field label="ملاحظات داخلية">
              <textarea
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={form.internalNotes}
                onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
              />
            </Field>

            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.publish}
                onChange={(e) => setForm({ ...form, publish: e.target.checked })}
              />
              نشر مباشرة كمتاحة على الموقع
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? 'جاري الحفظ…' : 'حفظ السيارة'}
              </button>
            </div>
          </form>
        </div>
      )}

    </AdminShell>
  );
}

function SpecChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-700">
      <span className="text-slate-400">{label}: </span>
      {value}
    </span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="mb-3 block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

