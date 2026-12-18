'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { uploadCarImages, uploadCarReport, type CarExtras } from '@/lib/api';

export const ORIGIN_AR: Record<string, string> = {
  gcc: 'خليجي',
  us: 'أمريكي',
  eu: 'أوروبي',
  korea: 'كوري',
  china: 'صيني',
  japan: 'ياباني',
  agency: 'وكالة',
  other: 'أخرى',
};

/** المفاتيح ثابتة ومترجمة في الموقع — النص الحر يُعرض كما هو */
export const FEATURE_AR: Record<string, string> = {
  sunroof: 'فتحة سقف',
  panoramic: 'سقف بانوراما',
  leather: 'فرش جلد',
  power_seats: 'مقاعد كهربائية',
  heated_seats: 'مقاعد مدفأة',
  cooled_seats: 'مقاعد مبردة',
  camera360: 'كاميرا 360',
  rear_camera: 'كاميرا خلفية',
  sensors: 'حساسات اصطفاف',
  auto_park: 'اصطفاف ذاتي',
  cruise: 'مثبت سرعة',
  adaptive_cruise: 'مثبت سرعة تكيفي',
  lane_assist: 'مساعد المسار',
  blind_spot: 'مراقبة النقطة العمياء',
  keyless: 'دخول وتشغيل بدون مفتاح',
  carplay: 'Apple CarPlay / Android Auto',
  navigation: 'نظام ملاحة',
  hud: 'شاشة أمامية HUD',
  wireless_charge: 'شحن لاسلكي',
  premium_audio: 'نظام صوت مميز',
  power_tailgate: 'صندوق كهربائي',
  ambient_light: 'إضاءة داخلية',
  led: 'إضاءة LED',
};

const NUMERIC = [
  'carseerOwners',
  'carseerAccidents',
  'transferFee',
  'licenseFee',
  'engineCc',
  'cylinders',
  'horsepower',
  'batteryKwh',
  'rangeKm',
] as const;
type NumericKey = (typeof NUMERIC)[number];

const INSURANCE_AR: Record<string, string> = {
  comprehensive: 'تأمين شامل',
  compulsory: 'تأمين إلزامي',
  none: 'غير مؤمّنة',
};

/** '' = لا يُعرض، 'yes' / 'no' */
type TriState = '' | 'yes' | 'no';
const fromBool = (v: boolean | null | undefined): TriState => (v == null ? '' : v ? 'yes' : 'no');
const toBool = (v: TriState) => (v === '' ? null : v === 'yes');

export type CarExtrasForm = Record<NumericKey, string> & {
  priceIncludesTax: TriState;
  priceIncludesTransfer: TriState;
  insuranceType: string;
  carseerReportUrl: string;
  licensedUntil: string;
  origin: string;
  features: string[];
  customFeatures: string;
  importantDetails: Array<{ url: string; caption: string }>;
};

export function extrasFromCar(d: CarExtras): CarExtrasForm {
  const features = d.features ?? [];
  return {
    ...(Object.fromEntries(NUMERIC.map((k) => [k, d[k] != null ? String(d[k]) : ''])) as Record<
      NumericKey,
      string
    >),
    priceIncludesTax: fromBool(d.priceIncludesTax),
    priceIncludesTransfer: fromBool(d.priceIncludesTransfer),
    insuranceType: d.insuranceType ?? '',
    carseerReportUrl: d.carseerReportUrl ?? '',
    licensedUntil: d.licensedUntil ?? '',
    origin: d.origin ?? '',
    features: features.filter((f) => f in FEATURE_AR),
    customFeatures: features.filter((f) => !(f in FEATURE_AR)).join('\n'),
    importantDetails: (d.importantDetails ?? []).map((i) => ({ url: i.url, caption: i.caption ?? '' })),
  };
}

export function extrasPayload(f: CarExtrasForm): CarExtras {
  const num = (v: string) => (v.trim() === '' ? null : Number(v));
  return {
    ...(Object.fromEntries(NUMERIC.map((k) => [k, num(f[k])])) as Record<NumericKey, number | null>),
    priceIncludesTax: toBool(f.priceIncludesTax),
    priceIncludesTransfer: toBool(f.priceIncludesTransfer),
    insuranceType: f.insuranceType || null,
    carseerReportUrl: f.carseerReportUrl.trim() || null,
    licensedUntil: f.licensedUntil || null,
    origin: f.origin || null,
    features: [
      ...f.features,
      ...f.customFeatures
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    ],
    importantDetails: f.importantDetails.map((i) => ({ url: i.url, caption: i.caption.trim() })),
  };
}

type Props = {
  value: CarExtrasForm;
  fuelType: string;
  onChange: (next: CarExtrasForm) => void;
};

const input = 'w-full rounded-xl border px-3 py-2 text-sm';

export function CarExtrasFields({ value, fuelType, onChange }: Props) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const set = (patch: Partial<CarExtrasForm>) => onChange({ ...value, ...patch });
  const electric = fuelType === 'electric' || fuelType === 'hybrid';

  const numberField = (key: NumericKey, label: string, step = '1') => (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      <input
        type="number"
        min={0}
        step={step}
        className={input}
        value={value[key]}
        onChange={(e) => set({ [key]: e.target.value } as Partial<CarExtrasForm>)}
      />
    </label>
  );

  async function uploadReport(file: File | undefined) {
    if (!file) return;
    setBusy('جاري رفع التقرير…');
    setError('');
    try {
      const { url } = await uploadCarReport(file);
      set({ carseerReportUrl: url });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع التقرير');
    } finally {
      setBusy('');
    }
  }

  async function uploadDetails(files: FileList | null) {
    if (!files?.length) return;
    setBusy('جاري رفع الصور…');
    setError('');
    try {
      const res = await uploadCarImages(files);
      set({
        importantDetails: [
          ...value.importantDetails,
          ...res.files.map((f) => ({ url: f.url, caption: '' })),
        ],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الصور');
    } finally {
      setBusy('');
    }
  }

  const triSelect = (key: 'priceIncludesTax' | 'priceIncludesTransfer', label: string) => (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      <select
        className={input}
        value={value[key]}
        onChange={(e) => set({ [key]: e.target.value as TriState })}
      >
        <option value="">— لا يُعرض</option>
        <option value="yes">شامل</option>
        <option value="no">غير شامل</option>
      </select>
    </label>
  );

  return (
    <div className="grid gap-4 sm:col-span-2">
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">توضيح السعر والتأمين</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {triSelect('priceIncludesTax', 'السعر والضريبة')}
          {triSelect('priceIncludesTransfer', 'السعر ونقل الملكية')}
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">التأمين</span>
            <select
              className={input}
              value={value.insuranceType}
              onChange={(e) => set({ insuranceType: e.target.value })}
            >
              <option value="">—</option>
              {Object.entries(INSURANCE_AR).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section className="rounded-xl border border-orange-200 bg-orange-50/40 p-4">
        <h3 className="text-sm font-bold text-slate-800">تقرير Carseer</h3>
        <p className="mb-3 text-xs text-slate-500">
          يظهر الزر والملخص وشارة الكرت فقط عند وجود رابط أو ملف تقرير.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-500">رابط التقرير أو ملف PDF</span>
            <div className="flex flex-wrap gap-2">
              <input
                className={`${input} min-w-[220px] flex-1`}
                dir="ltr"
                placeholder="https://…"
                value={value.carseerReportUrl}
                onChange={(e) => set({ carseerReportUrl: e.target.value })}
              />
              <label className="cursor-pointer rounded-xl border bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50">
                رفع PDF
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => uploadReport(e.target.files?.[0])}
                />
              </label>
            </div>
          </label>
          {numberField('carseerOwners', 'عدد الملّاك')}
          {numberField('carseerAccidents', 'عدد الحوادث')}
          {numberField('transferFee', 'رسوم نقل الملكية (JOD)')}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">الترخيص والمواصفات</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">مرخّصة لغاية</span>
            <input
              type="month"
              className={input}
              value={value.licensedUntil}
              onChange={(e) => set({ licensedUntil: e.target.value })}
            />
          </label>
          {numberField('licenseFee', 'رسوم الترخيص السنوية (JOD)')}
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">المنشأ</span>
            <select
              className={input}
              value={value.origin}
              onChange={(e) => set({ origin: e.target.value })}
            >
              <option value="">—</option>
              {Object.entries(ORIGIN_AR).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {numberField('engineCc', 'سعة المحرك (cc)')}
          {numberField('cylinders', 'عدد السلندرات')}
          {numberField('horsepower', 'القوة (حصان)')}
          {electric && numberField('batteryKwh', 'سعة البطارية (kWh)', '0.1')}
          {electric && numberField('rangeKm', 'المدى (كم)')}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">الإضافات المتوفرة</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.entries(FEATURE_AR).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={value.features.includes(k)}
                onChange={(e) =>
                  set({
                    features: e.target.checked
                      ? [...value.features, k]
                      : value.features.filter((f) => f !== k),
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
        <label className="mt-3 block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">إضافات أخرى (سطر لكل إضافة)</span>
          <textarea
            rows={2}
            className={input}
            value={value.customFeatures}
            onChange={(e) => set({ customFeatures: e.target.value })}
          />
        </label>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">تفاصيل مهمة</h3>
            <p className="text-xs text-slate-500">صور العداد، المفاتيح، وأي عيب — مع وصف قصير.</p>
          </div>
          <label className="cursor-pointer rounded-xl border bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50">
            إضافة صور
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => uploadDetails(e.target.files)}
            />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {value.importantDetails.map((item, i) => (
            <div key={item.url} className="flex gap-2 rounded-xl border p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
              <input
                className={`${input} self-center`}
                placeholder="مثال: العداد 45,000 كم"
                value={item.caption}
                onChange={(e) =>
                  set({
                    importantDetails: value.importantDetails.map((d, j) =>
                      j === i ? { ...d, caption: e.target.value } : d,
                    ),
                  })
                }
              />
              <button
                type="button"
                aria-label="حذف"
                className="self-center rounded-lg p-2 text-red-500 hover:bg-red-50"
                onClick={() =>
                  set({ importantDetails: value.importantDetails.filter((_, j) => j !== i) })
                }
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {(busy || error) && (
        <p className={`text-xs ${error ? 'text-red-600' : 'text-slate-500'}`}>{error || busy}</p>
      )}
    </div>
  );
}
