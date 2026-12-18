'use client';

import { useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import {
  Calculator,
  Car,
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Package,
  X,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Money } from '@/components/money';
import { SITE } from '@/lib/navigation';
import {
  estimateValuation,
  submitValuationRequest,
  uploadValuationPhotos,
  type ValuationEstimate,
  type ValuationTradeInOption,
} from '@/lib/api';

const CONDITIONS = [
  { id: 'excellent', ar: 'ممتازة', en: 'Excellent' },
  { id: 'good', ar: 'جيدة', en: 'Good' },
  { id: 'fair', ar: 'متوسطة', en: 'Fair' },
  { id: 'poor', ar: 'تحتاج صيانة', en: 'Needs work' },
] as const;

const FUEL = [
  { id: 'petrol', ar: 'بنزين', en: 'Petrol' },
  { id: 'diesel', ar: 'ديزل', en: 'Diesel' },
  { id: 'hybrid', ar: 'هايبرد', en: 'Hybrid' },
  { id: 'electric', ar: 'كهرباء', en: 'Electric' },
] as const;

const TRANS = [
  { id: 'auto', ar: 'أوتوماتيك', en: 'Auto' },
  { id: 'manual', ar: 'عادي', en: 'Manual' },
  { id: 'cvt', ar: 'CVT', en: 'CVT' },
] as const;

const BODY = [
  { id: 'sedan', ar: 'سيدان', en: 'Sedan' },
  { id: 'suv', ar: 'SUV', en: 'SUV' },
  { id: 'hatchback', ar: 'هاتشباك', en: 'Hatchback' },
  { id: 'coupe', ar: 'كوبيه', en: 'Coupe' },
  { id: 'pickup', ar: 'بيك أب', en: 'Pickup' },
  { id: 'other', ar: 'أخرى', en: 'Other' },
] as const;

type Step = 'form' | 'result' | 'contact' | 'done';

const MIN_EXTERIOR = 2;
const MIN_INTERIOR = 2;
const MAX_PER_GROUP = 8;

export function ValuationWizard() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const exteriorInput = useRef<HTMLInputElement>(null);
  const interiorInput = useRef<HTMLInputElement>(null);
  const inspectionInput = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<'exterior' | 'interior' | 'inspection' | null>(
    null,
  );
  const [error, setError] = useState('');
  const [estimate, setEstimate] = useState<ValuationEstimate | null>(null);
  const [selectedCar, setSelectedCar] = useState<ValuationTradeInOption | null>(null);
  const [requestId, setRequestId] = useState('');

  const [carForm, setCarForm] = useState({
    makeName: '',
    modelName: '',
    trimName: '',
    year: new Date().getFullYear() - 3,
    mileage: 50000,
    condition: 'good' as (typeof CONDITIONS)[number]['id'],
    colorExterior: '',
    colorInterior: '',
    fuelType: 'petrol',
    transmission: 'auto',
    bodyType: 'sedan',
    plateNumber: '',
    vin: '',
    city: 'عمّان',
    hasAccident: false,
    keysCount: 2,
    exteriorImages: [] as string[],
    interiorImages: [] as string[],
    inspectionImages: [] as string[],
  });

  const [contact, setContact] = useState({
    fullName: '',
    phone: '',
    email: '',
    notes: '',
  });

  async function handleUpload(
    kind: 'exterior' | 'interior' | 'inspection',
    fileList: FileList | null,
  ) {
    if (!fileList?.length) return;
    const current =
      kind === 'exterior'
        ? carForm.exteriorImages
        : kind === 'interior'
          ? carForm.interiorImages
          : carForm.inspectionImages;
    const room = MAX_PER_GROUP - current.length;
    if (room <= 0) {
      setError(
        isEn
          ? `Max ${MAX_PER_GROUP} photos per group`
          : `الحد الأقصى ${MAX_PER_GROUP} صور لكل مجموعة`,
      );
      return;
    }
    const files = Array.from(fileList).slice(0, room);
    setUploading(kind);
    setError('');
    try {
      const res = await uploadValuationPhotos(files);
      const urls = res.files.map((f) => f.url);
      setCarForm((f) => {
        if (kind === 'exterior') return { ...f, exteriorImages: [...f.exteriorImages, ...urls] };
        if (kind === 'interior') return { ...f, interiorImages: [...f.interiorImages, ...urls] };
        return { ...f, inspectionImages: [...f.inspectionImages, ...urls] };
      });
    } catch {
      setError(isEn ? 'Photo upload failed' : 'فشل رفع الصور');
    } finally {
      setUploading(null);
      if (kind === 'exterior' && exteriorInput.current) exteriorInput.current.value = '';
      if (kind === 'interior' && interiorInput.current) interiorInput.current.value = '';
      if (kind === 'inspection' && inspectionInput.current) inspectionInput.current.value = '';
    }
  }

  function removePhoto(kind: 'exterior' | 'interior' | 'inspection', url: string) {
    setCarForm((f) => {
      if (kind === 'exterior')
        return { ...f, exteriorImages: f.exteriorImages.filter((u) => u !== url) };
      if (kind === 'interior')
        return { ...f, interiorImages: f.interiorImages.filter((u) => u !== url) };
      return { ...f, inspectionImages: f.inspectionImages.filter((u) => u !== url) };
    });
  }

  async function handleEstimate(e: React.FormEvent) {
    e.preventDefault();
    if (
      carForm.exteriorImages.length < MIN_EXTERIOR ||
      carForm.interiorImages.length < MIN_INTERIOR
    ) {
      setError(
        isEn
          ? `Please add at least ${MIN_EXTERIOR} exterior and ${MIN_INTERIOR} interior photos`
          : `أضف على الأقل ${MIN_EXTERIOR} صور للخارج و${MIN_INTERIOR} للداخل`,
      );
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await estimateValuation({
        makeName: carForm.makeName,
        modelName: carForm.modelName,
        year: carForm.year,
        mileage: carForm.mileage,
        condition: carForm.condition,
      });
      setEstimate(res);
      setSelectedCar(null);
      setStep('result');
    } catch {
      setError(isEn ? 'Could not calculate estimate. Try again.' : 'تعذّر حساب التقدير. حاول مجدداً.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!estimate) return;
    setLoading(true);
    setError('');
    try {
      const res = await submitValuationRequest({
        ...carForm,
        ...contact,
        tradeInCarId: selectedCar?.id,
      });
      setRequestId(res.id);
      setStep('done');
    } catch {
      setError(isEn ? 'Could not submit request.' : 'تعذّر إرسال الطلب.');
    } finally {
      setLoading(false);
    }
  }

  const waText = encodeURIComponent(
    isEn
      ? `Hello, I got a trade-in estimate for ${carForm.makeName} ${carForm.modelName} ${carForm.year}: ${estimate?.estimateLow}-${estimate?.estimateHigh} JOD${selectedCar ? `. Interested in ${selectedCar.title}` : ''}`
      : `مرحبا، حصلت على تقدير استبدال لـ ${carForm.makeName} ${carForm.modelName} ${carForm.year}: ${estimate?.estimateLow}-${estimate?.estimateHigh} د.ا${selectedCar ? `. مهتم بـ ${selectedCar.title}` : ''}`,
  );

  if (step === 'done') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-accent/30 bg-surface-soft p-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
        <h2 className="text-2xl font-bold text-foreground">
          {isEn ? 'Request received' : 'تم استلام طلبك'}
        </h2>
        <p className="mt-2 text-sm text-foreground/65">
          {isEn
            ? 'Our team will review your photos and confirm the offer within 48 hours.'
            : 'سيراجع فريقنا الصور ويؤكّد العرض خلال 48 ساعة.'}
        </p>
        {requestId && (
          <p className="mt-2 text-xs text-foreground/40" dir="ltr">
            #{requestId.slice(0, 8)}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-accent bg-accent px-4 py-2.5 text-sm font-bold text-black"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 rounded-xl border border-accent/40 px-4 py-2.5 text-sm font-semibold"
          >
            {isEn ? 'Browse cars' : 'تصفّح السيارات'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
          <Package className="h-3.5 w-3.5" />
          {isEn ? 'Instant valuation → Guaranteed trade-in' : 'تقييم فوري → استبدال مضمون'}
        </p>
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
          {isEn ? 'Value your car in minutes' : 'قيّم سيارتك خلال دقائق'}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-foreground/60">
          {isEn
            ? 'Enter full car details and clear exterior/interior photos for a professional estimate.'
            : 'أدخل بيانات السيارة كاملة مع صور واضحة للخارج والداخل لتقييم احترافي.'}
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      {step === 'form' && (
        <form
          onSubmit={handleEstimate}
          className="space-y-6 rounded-2xl border border-foreground/10 bg-surface-soft p-5 sm:p-6"
        >
          <section className="space-y-4">
            <h2 className="text-sm font-bold text-accent">
              {isEn ? '1) Car details' : '١) بيانات السيارة'}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={isEn ? 'Make *' : 'الشركة *'}>
                <input
                  required
                  placeholder="Toyota / BYD…"
                  value={carForm.makeName}
                  onChange={(e) => setCarForm({ ...carForm, makeName: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Model *' : 'الموديل *'}>
                <input
                  required
                  placeholder="Corolla / Yuan Plus…"
                  value={carForm.modelName}
                  onChange={(e) => setCarForm({ ...carForm, modelName: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Trim / variant' : 'الفئة / التريم'}>
                <input
                  placeholder={isEn ? 'Flagship / Limited…' : 'فلاجشيب / ليمتد…'}
                  value={carForm.trimName}
                  onChange={(e) => setCarForm({ ...carForm, trimName: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Year *' : 'سنة الصنع *'}>
                <input
                  required
                  type="number"
                  min={1990}
                  max={2100}
                  value={carForm.year}
                  onChange={(e) => setCarForm({ ...carForm, year: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Mileage (km) *' : 'الممشى (كم) *'}>
                <input
                  required
                  type="number"
                  min={0}
                  value={carForm.mileage}
                  onChange={(e) => setCarForm({ ...carForm, mileage: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'City' : 'المدينة'}>
                <input
                  value={carForm.city}
                  onChange={(e) => setCarForm({ ...carForm, city: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Exterior color' : 'اللون الخارجي'}>
                <input
                  value={carForm.colorExterior}
                  onChange={(e) => setCarForm({ ...carForm, colorExterior: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Interior color' : 'اللون الداخلي'}>
                <input
                  value={carForm.colorInterior}
                  onChange={(e) => setCarForm({ ...carForm, colorInterior: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Fuel' : 'الوقود'}>
                <select
                  className={inputCls}
                  value={carForm.fuelType}
                  onChange={(e) => setCarForm({ ...carForm, fuelType: e.target.value })}
                >
                  {FUEL.map((f) => (
                    <option key={f.id} value={f.id}>
                      {isEn ? f.en : f.ar}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={isEn ? 'Transmission' : 'ناقل الحركة'}>
                <select
                  className={inputCls}
                  value={carForm.transmission}
                  onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}
                >
                  {TRANS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {isEn ? t.en : t.ar}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={isEn ? 'Body type' : 'نوع الهيكل'}>
                <select
                  className={inputCls}
                  value={carForm.bodyType}
                  onChange={(e) => setCarForm({ ...carForm, bodyType: e.target.value })}
                >
                  {BODY.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isEn ? b.en : b.ar}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={isEn ? 'Keys count' : 'عدد المفاتيح'}>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={carForm.keysCount}
                  onChange={(e) => setCarForm({ ...carForm, keysCount: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'Plate number' : 'رقم اللوحة'}>
                <input
                  dir="ltr"
                  value={carForm.plateNumber}
                  onChange={(e) => setCarForm({ ...carForm, plateNumber: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label={isEn ? 'VIN (optional)' : 'رقم الشاصي (اختياري)'}>
                <input
                  dir="ltr"
                  value={carForm.vin}
                  onChange={(e) => setCarForm({ ...carForm, vin: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label={isEn ? 'Overall condition *' : 'الحالة العامة *'}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CONDITIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCarForm({ ...carForm, condition: c.id })}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                      carForm.condition === c.id
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-foreground/15 text-foreground/70 hover:border-accent/40'
                    }`}
                  >
                    {isEn ? c.en : c.ar}
                  </button>
                ))}
              </div>
            </Field>

            <label className="flex items-center gap-2 text-sm text-foreground/75">
              <input
                type="checkbox"
                checked={carForm.hasAccident}
                onChange={(e) => setCarForm({ ...carForm, hasAccident: e.target.checked })}
                className="h-4 w-4 rounded border-foreground/30"
              />
              {isEn ? 'Has accident / body repair history' : 'يوجد حادث أو إصلاح هيكل سابق'}
            </label>
          </section>

          <section className="space-y-4 border-t border-foreground/10 pt-5">
            <h2 className="text-sm font-bold text-accent">
              {isEn ? '2) Photos (required)' : '٢) الصور (إلزامي)'}
            </h2>
            <p className="text-xs text-foreground/50">
              {isEn
                ? `At least ${MIN_EXTERIOR} exterior (front, side, rear…) and ${MIN_INTERIOR} interior (dashboard, seats…).`
                : `على الأقل ${MIN_EXTERIOR} للخارج (أمام، جانب، خلف…) و${MIN_INTERIOR} للداخل (تابلو، مقاعد…).`}
            </p>

            <PhotoGroup
              title={isEn ? 'Exterior' : 'صور الخارج'}
              urls={carForm.exteriorImages}
              min={MIN_EXTERIOR}
              uploading={uploading === 'exterior'}
              isEn={isEn}
              inputRef={exteriorInput}
              onPick={(files) => void handleUpload('exterior', files)}
              onRemove={(url) => removePhoto('exterior', url)}
            />
            <PhotoGroup
              title={isEn ? 'Interior' : 'صور الداخل'}
              urls={carForm.interiorImages}
              min={MIN_INTERIOR}
              uploading={uploading === 'interior'}
              isEn={isEn}
              inputRef={interiorInput}
              onPick={(files) => void handleUpload('interior', files)}
              onRemove={(url) => removePhoto('interior', url)}
            />
            <PhotoGroup
              title={isEn ? 'Inspection / report (optional)' : 'صور الفحص / التقرير (اختياري)'}
              urls={carForm.inspectionImages}
              min={0}
              uploading={uploading === 'inspection'}
              isEn={isEn}
              inputRef={inspectionInput}
              onPick={(files) => void handleUpload('inspection', files)}
              onRemove={(url) => removePhoto('inspection', url)}
            />
          </section>

          <button
            type="submit"
            disabled={loading || Boolean(uploading)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-bold text-black disabled:opacity-60"
          >
            <Calculator className="h-4 w-4" />
            {loading
              ? isEn
                ? 'Calculating…'
                : 'جاري الحساب…'
              : isEn
                ? 'Get instant estimate'
                : 'احسب التقدير فوراً'}
          </button>
        </form>
      )}

      {(step === 'result' || step === 'contact') && estimate && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-accent/35 bg-gradient-to-br from-accent/10 via-surface to-surface-soft p-5 sm:p-6">
            <p className="text-sm text-foreground/60">
              {isEn ? 'Preliminary trade-in range' : 'نطاق الاستبدال المبدئي'}
            </p>
            <p className="mt-1 font-display text-3xl font-black text-accent sm:text-4xl">
              <Money amount={estimate.estimateLow} baseCurrency={estimate.currency} />
              <span className="mx-2 text-foreground/40">–</span>
              <Money amount={estimate.estimateHigh} baseCurrency={estimate.currency} />
            </p>
            <p className="mt-2 text-sm text-foreground/55">
              {isEn ? 'Mid estimate' : 'التقدير الوسط'}:{' '}
              <span className="font-bold text-foreground">
                <Money amount={estimate.estimateMid} baseCurrency={estimate.currency} />
              </span>
              {' · '}
              {isEn ? `Valid ${estimate.validHours}h` : `صالح ${estimate.validHours} ساعة`}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-foreground/45">
              {isEn ? estimate.disclaimerEn : estimate.disclaimerAr}
            </p>
            <p className="mt-2 text-xs text-foreground/45">
              {carForm.exteriorImages.length + carForm.interiorImages.length}{' '}
              {isEn ? 'photos attached' : 'صورة مرفقة'}
            </p>
          </div>

          {estimate.tradeInOptions.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
                <Car className="h-5 w-5 text-accent" />
                {isEn ? 'Book a trade-in today' : 'احجز استبدال اليوم'}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {estimate.tradeInOptions.map((car) => {
                  const active = selectedCar?.id === car.id;
                  return (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => setSelectedCar(active ? null : car)}
                      className={`rounded-2xl border p-3 text-start transition ${
                        active
                          ? 'border-accent bg-accent/10'
                          : 'border-foreground/10 bg-surface-soft hover:border-accent/40'
                      }`}
                    >
                      <p className="font-bold text-foreground">{car.title}</p>
                      <p className="mt-1 text-sm text-foreground/60">
                        {isEn ? 'Price' : 'السعر'}:{' '}
                        <Money amount={car.cashPrice} baseCurrency={car.currency} />
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-accent">
                        {isEn ? 'You pay approx.' : 'تدفع تقريباً'}{' '}
                        <Money amount={car.difference} baseCurrency={car.currency} allowZero />
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'result' && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStep('contact')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-bold text-black sm:flex-none"
              >
                {isEn ? 'Reserve trade-in' : 'احجز الاستبدال'}
              </button>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="rounded-xl border border-foreground/20 px-4 py-3 text-sm font-semibold"
              >
                {isEn ? 'Edit details' : 'تعديل البيانات'}
              </button>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-accent/40 px-4 py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          )}

          {step === 'contact' && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-foreground/10 bg-surface-soft p-5"
            >
              <h2 className="text-lg font-bold">
                {isEn ? 'Your contact details' : 'بيانات التواصل'}
              </h2>
              {selectedCar && (
                <p className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm">
                  {isEn ? 'Selected car' : 'السيارة المختارة'}:{' '}
                  <strong>{selectedCar.title}</strong>
                </p>
              )}
              <Field label={isEn ? 'Full name *' : 'الاسم الكامل *'}>
                <input
                  required
                  className={inputCls}
                  value={contact.fullName}
                  onChange={(e) => setContact({ ...contact, fullName: e.target.value })}
                />
              </Field>
              <Field label={isEn ? 'Phone *' : 'الهاتف *'}>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="07XXXXXXXX"
                  className={inputCls}
                  dir="ltr"
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                />
              </Field>
              <Field label={isEn ? 'Email (optional)' : 'البريد (اختياري)'}>
                <input
                  type="email"
                  className={inputCls}
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                />
              </Field>
              <Field label={isEn ? 'Extra notes' : 'ملاحظات إضافية'}>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={contact.notes}
                  onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                  placeholder={
                    isEn
                      ? 'Service history, battery health, extras…'
                      : 'سجل صيانة، صحة البطارية، إضافات…'
                  }
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex flex-1 items-center justify-center rounded-xl border border-accent bg-accent px-4 py-3 text-sm font-bold text-black disabled:opacity-60 sm:flex-none"
                >
                  {loading
                    ? isEn
                      ? 'Sending…'
                      : 'جاري الإرسال…'
                    : isEn
                      ? 'Confirm reservation'
                      : 'تأكيد الحجز'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('result')}
                  className="rounded-xl border border-foreground/20 px-4 py-3 text-sm font-semibold"
                >
                  {isEn ? 'Back' : 'رجوع'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function PhotoGroup({
  title,
  urls,
  min,
  uploading,
  isEn,
  inputRef,
  onPick,
  onRemove,
}: {
  title: string;
  urls: string[];
  min: number;
  uploading: boolean;
  isEn: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onPick: (files: FileList | null) => void;
  onRemove: (url: string) => void;
}) {
  const ok = urls.length >= min;
  return (
    <div className="rounded-xl border border-foreground/10 bg-surface p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">
          {title}{' '}
          <span className={ok ? 'text-emerald-400' : 'text-amber-300'}>
            ({urls.length}/{min}+)
          </span>
        </p>
        <button
          type="button"
          disabled={uploading || urls.length >= MAX_PER_GROUP}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-1.5 text-xs font-bold text-accent disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {uploading ? (isEn ? 'Uploading…' : 'جاري الرفع…') : isEn ? 'Add photos' : 'أضف صوراً'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => onPick(e.target.files)}
        />
      </div>
      {urls.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {urls.map((url) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-lg bg-black/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(url)}
                className="absolute start-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-red-600"
                aria-label="remove"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-4 text-center text-xs text-foreground/40">
          {isEn ? 'No photos yet' : 'لا صور بعد'}
        </p>
      )}
    </div>
  );
}

const inputCls =
  'w-full rounded-xl border border-foreground/15 bg-surface px-3 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-foreground/60">{label}</span>
      {children}
    </label>
  );
}
