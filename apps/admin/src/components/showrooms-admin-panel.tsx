'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Plus, Store } from 'lucide-react';
import {
  createBranch,
  deleteBranch,
  getBranchesAdmin,
  updateBranch,
  uploadBranchLogo,
  type BranchOption,
  type BranchPayload,
} from '@/lib/api';
import { VisibilityToggle } from '@/components/visibility-toggle';

const WEEK_DAYS = [
  { key: 'sat', label: 'السبت' },
  { key: 'sun', label: 'الأحد' },
  { key: 'mon', label: 'الاثنين' },
  { key: 'tue', label: 'الثلاثاء' },
  { key: 'wed', label: 'الأربعاء' },
  { key: 'thu', label: 'الخميس' },
  { key: 'fri', label: 'الجمعة' },
] as const;

type DayKey = (typeof WEEK_DAYS)[number]['key'];

const TIME_OPTIONS = Array.from({ length: 31 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

const HOUR_PRESETS = [
  {
    label: 'سبت–خميس ١٠–٨ م',
    days: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'] as DayKey[],
    open: '10:00',
    close: '20:00',
  },
  {
    label: 'سبت–خميس ٩–٩ م',
    days: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'] as DayKey[],
    open: '09:00',
    close: '21:00',
  },
  {
    label: 'يومياً ١٠–١٠ م',
    days: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'] as DayKey[],
    open: '10:00',
    close: '22:00',
  },
];

type FormState = {
  name: string;
  logoUrl: string;
  address: string;
  phone: string;
  description: string;
  mapUrl: string;
  isActive: boolean;
  isPartner: boolean;
  openDays: DayKey[];
  openTime: string;
  closeTime: string;
};

const emptyForm: FormState = {
  name: '',
  logoUrl: '',
  address: '',
  phone: '',
  description: '',
  mapUrl: '',
  /** مخفي حتى يتم التعاقد والتفعيل يدوياً */
  isActive: false,
  isPartner: true,
  openDays: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'],
  openTime: '10:00',
  closeTime: '20:00',
};

function formatWorkingHours(days: DayKey[], open: string, close: string): string {
  if (!days.length) return '';
  const ordered = WEEK_DAYS.filter((d) => days.includes(d.key));
  const labels = ordered.map((d) => d.label);
  const range =
    labels.length === 1
      ? labels[0]!
      : labels.length === WEEK_DAYS.length
        ? 'يومياً'
        : `${labels[0]}–${labels[labels.length - 1]}`;
  const closed = WEEK_DAYS.filter((d) => !days.includes(d.key)).map((d) => d.label);
  const base = `${range} ${open}–${close}`;
  if (!closed.length) return base;
  if (closed.length === 1) return `${base} · ${closed[0]} مغلق`;
  return `${base} · مغلق: ${closed.join('، ')}`;
}

function parseWorkingHours(raw?: string | null): Pick<FormState, 'openDays' | 'openTime' | 'closeTime'> {
  const fallback = {
    openDays: emptyForm.openDays,
    openTime: emptyForm.openTime,
    closeTime: emptyForm.closeTime,
  };
  if (!raw) return fallback;

  const timeMatch = raw.match(/(\d{1,2}:\d{2})\s*[–\-]\s*(\d{1,2}:\d{2})/);
  const openTime = timeMatch?.[1] ? timeMatch[1].padStart(5, '0') : fallback.openTime;
  const closeTime = timeMatch?.[2] ? timeMatch[2].padStart(5, '0') : fallback.closeTime;

  if (raw.includes('يومياً')) {
    return { openDays: WEEK_DAYS.map((d) => d.key), openTime, closeTime };
  }

  const openDays = WEEK_DAYS.filter((d) => raw.includes(d.label) && !raw.includes(`${d.label} مغلق`)).map(
    (d) => d.key,
  );

  if (raw.includes('السبت') && raw.includes('الخميس') && !raw.includes('الجمعة') && openDays.length <= 2) {
    return {
      openDays: ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'],
      openTime,
      closeTime,
    };
  }

  return {
    openDays: openDays.length ? openDays : fallback.openDays,
    openTime,
    closeTime,
  };
}

type Props = {
  /** عند التضمين داخل صفحة الشركاء — إخفاء زر التحديث الخارجي */
  compact?: boolean;
  reloadToken?: number;
};

export function ShowroomsAdminPanel({ compact, reloadToken = 0 }: Props) {
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formKey, setFormKey] = useState(0);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const workingHoursPreview = useMemo(
    () => formatWorkingHours(form.openDays, form.openTime, form.closeTime),
    [form.openDays, form.openTime, form.closeTime],
  );

  async function load() {
    setLoading(true);
    setError('');
    try {
      setBranches(await getBranchesAdmin());
    } catch {
      setBranches([]);
      setError('تعذّر تحميل المعارض. تأكد من تسجيل الدخول وتشغيل الـ API.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [reloadToken]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormKey((k) => k + 1);
    setShowForm(true);
  }

  function openEdit(b: BranchOption) {
    const hours = parseWorkingHours(b.workingHours);
    setEditingId(b.id);
    setForm({
      name: b.name,
      logoUrl: b.logoUrl ?? '',
      address: b.address ?? '',
      phone: b.phone ?? '',
      description: b.description ?? '',
      mapUrl: b.mapUrl ?? '',
      isActive: b.isActive ?? true,
      isPartner: b.isPartner ?? false,
      ...hours,
    });
    setFormKey((k) => k + 1);
    setShowForm(true);
  }

  async function handleLogo(file: File | null) {
    if (!file) return;
    try {
      const up = await uploadBranchLogo(file);
      setForm((f) => ({ ...f, logoUrl: up.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع اللوقو');
    }
  }

  function toggleDay(key: DayKey) {
    setForm((f) => {
      const has = f.openDays.includes(key);
      const openDays = has ? f.openDays.filter((d) => d !== key) : [...f.openDays, key];
      return { ...f, openDays };
    });
  }

  function applyPreset(preset: (typeof HOUR_PRESETS)[number]) {
    setForm((f) => ({
      ...f,
      openDays: [...preset.days],
      openTime: preset.open,
      closeTime: preset.close,
    }));
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '').trim();
    const address = String(fd.get('address') ?? '').trim();
    const phone = String(fd.get('phone') ?? '').trim();
    const mapUrl = String(fd.get('mapUrl') ?? '').trim();
    const description = String(fd.get('description') ?? '').trim();
    const isActive = fd.get('isActive') === 'on';
    const isPartner = fd.get('isPartner') === 'on';

    if (!name) {
      setError('اسم الفرع/المعرض مطلوب');
      return;
    }
    if (!form.openDays.length) {
      setError('اختر يوماً واحداً على الأقل لساعات العمل');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload: BranchPayload = {
        name,
        logoUrl: form.logoUrl.trim(),
        address: address || undefined,
        phone: phone || undefined,
        workingHours: workingHoursPreview || undefined,
        description: description || undefined,
        mapUrl: mapUrl || undefined,
        isActive,
        isPartner,
      };
      if (editingId) await updateBranch(editingId, payload);
      else await createBranch(payload);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ المعرض');
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility(b: BranchOption) {
    const next = !b.isActive;
    setTogglingId(b.id);
    setError('');
    try {
      await updateBranch(b.id, { isActive: next });
      setBranches((list) =>
        list.map((x) => (x.id === b.id ? { ...x, isActive: next } : x)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تغيير الظهور');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(b: BranchOption) {
    if (b.carsCount) {
      setError(
        `لا يمكن حذف «${b.name}» وفيه ${b.carsCount} سيارة — أخفه عن الموقع أو انقل السيارات أولاً.`,
      );
      return;
    }
    const ok = window.confirm(`حذف المعرض «${b.name}» نهائياً؟`);
    if (!ok) return;
    try {
      await deleteBranch(b.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حذف المعرض');
    }
  }

  return (
    <div>
      <div className={`mb-5 flex flex-wrap items-start justify-between gap-3 ${compact ? '' : ''}`}>
        <p className="text-sm text-slate-600">
          كل معرض = فرع سيارات. استخدم مفتاح ظاهر/مخفي أعلى البطاقة للتحكم بالظهور على الموقع.
          عند إضافة سيارة اختر المعرض الذي تُعرض فيه.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          إضافة معرض
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {branches.map((b) => (
            <article key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {b.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={b.logoUrl}
                      alt={b.name}
                      className="h-12 w-28 rounded-md border bg-slate-50 object-contain"
                    />
                  ) : (
                    <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                      <Store className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <h2 className="font-bold text-slate-900">
                      {b.name}
                      {b.isPartner && (
                        <span className="ms-2 rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-800">
                          معرض شريك
                        </span>
                      )}
                    </h2>
                    {b.address && <p className="mt-0.5 text-xs text-slate-500">{b.address}</p>}
                  </div>
                </div>
                <VisibilityToggle
                  visible={Boolean(b.isActive)}
                  busy={togglingId === b.id}
                  onToggle={() => void toggleVisibility(b)}
                />
              </div>

              <div className="mt-4 space-y-1.5 text-sm text-slate-600">
                {b.phone && <p>هاتف: {b.phone}</p>}
                {b.workingHours && <p>الدوام: {b.workingHours}</p>}
                <p className="text-xs text-slate-500">سيارات مرتبطة: {b.carsCount ?? 0}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="rounded-lg bg-primary/90 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  تعديل
                </button>
                {b.mapUrl && (
                  <a
                    href={b.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                  >
                    فتح على الخريطة
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(b)}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                >
                  حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !branches.length && (
        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
          لا توجد معارض بعد. أضف معرضك الأول مع العنوان وساعات العمل.
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <form
            key={formKey}
            onSubmit={handleSave}
            dir="rtl"
            lang="ar"
            className="my-6 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="mb-1 text-xl font-bold">
              {editingId ? 'تعديل المعرض' : 'إضافة معرض جديد'}
            </h2>
            <p className="mb-5 text-sm text-slate-500">
              تُربط السيارات بهذا المعرض. فروع قازان تظهر في صفحة التواصل، والمعارض الشريكة تظهر في صفحات سياراتها فقط.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">اسم المعرض *</span>
                <input
                  name="name"
                  required
                  dir="rtl"
                  lang="ar"
                  autoComplete="organization"
                  defaultValue={form.name}
                  className="w-full rounded-xl border px-3 py-2"
                  placeholder="مثال: معرض قازان — العبدلي"
                />
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">لوقو المعرض</span>
                <div className="flex flex-wrap items-center gap-3">
                  {form.logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.logoUrl}
                      alt=""
                      className="h-12 w-28 rounded border object-contain"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*,.svg"
                    onChange={(e) => void handleLogo(e.target.files?.[0] || null)}
                  />
                  {form.logoUrl && (
                    <button
                      type="button"
                      className="text-xs text-red-600"
                      onClick={() => setForm((f) => ({ ...f, logoUrl: '' }))}
                    >
                      إزالة اللوقو
                    </button>
                  )}
                </div>
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">العنوان التفصيلي</span>
                <input
                  name="address"
                  dir="rtl"
                  lang="ar"
                  defaultValue={form.address}
                  className="w-full rounded-xl border px-3 py-2"
                  placeholder="الشارع، المنطقة، المدينة…"
                />
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">الهاتف</span>
                <input
                  name="phone"
                  type="tel"
                  dir="ltr"
                  inputMode="tel"
                  defaultValue={form.phone}
                  className="w-full rounded-xl border px-3 py-2"
                />
              </label>

              <div className="sm:col-span-2 rounded-2xl border bg-slate-50/80 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">ساعات العمل</p>
                  <div className="flex flex-wrap gap-1.5">
                    {HOUR_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className="rounded-full border bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-primary hover:text-primary"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="mb-2 text-xs text-slate-500">أيام الدوام</p>
                <div className="mb-4 flex flex-wrap gap-2">
                  {WEEK_DAYS.map((d) => {
                    const on = form.openDays.includes(d.key);
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => toggleDay(d.key)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          on
                            ? 'bg-primary text-white'
                            : 'border bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium">من الساعة</span>
                    <select
                      dir="ltr"
                      className="w-full rounded-xl border bg-white px-3 py-2"
                      value={form.openTime}
                      onChange={(e) => setForm({ ...form, openTime: e.target.value })}
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium">إلى الساعة</span>
                    <select
                      dir="ltr"
                      className="w-full rounded-xl border bg-white px-3 py-2"
                      value={form.closeTime}
                      onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <p className="mt-3 rounded-xl border border-primary/20 bg-white px-3 py-2 text-sm text-slate-700">
                  <span className="text-xs font-medium text-slate-400">معاينة: </span>
                  {workingHoursPreview || 'اختر أيام الدوام'}
                </p>
              </div>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">رابط الخريطة (Google Maps)</span>
                <input
                  name="mapUrl"
                  type="url"
                  dir="ltr"
                  defaultValue={form.mapUrl}
                  className="w-full rounded-xl border px-3 py-2"
                  placeholder="https://maps.google.com/…"
                />
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium">وصف المعرض</span>
                <textarea
                  name="description"
                  rows={3}
                  dir="rtl"
                  lang="ar"
                  defaultValue={form.description}
                  className="w-full rounded-xl border px-3 py-2"
                />
              </label>

              <label className="flex items-start gap-2 text-sm sm:col-span-2">
                <input name="isPartner" type="checkbox" defaultChecked={form.isPartner} className="mt-0.5" />
                <span>
                  <span className="font-medium">معرض شريك باتفاقية</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    عند إضافة سيارة له تختار: إعلان مجاني (يظهر رقمه) أو PRO (يظهر رقم قازان). ألغِ العلامة لفروع قازان.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2 text-sm sm:col-span-2">
                <input name="isActive" type="checkbox" defaultChecked={form.isActive} className="mt-0.5" />
                <span>
                  <span className="font-medium">ظاهر على الموقع</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    اتركه معطّلاً حتى يتم التعاقد، ثم فعّله من البطاقة أو من هنا.
                  </span>
                </span>
              </label>
            </div>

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
                {saving ? 'جاري الحفظ…' : 'حفظ المعرض'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
