'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, MessageCircle, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import {
  ValuationPhotoLightbox,
  ValuationPhotoStrip,
  usePhotoLightbox,
  type GalleryItem,
} from '@/components/valuation-photo-viewer';
import {
  openValuationWhatsApp,
  WA_STATUS_BUTTONS,
  type ValuationWaStatus,
} from '@/lib/valuation-whatsapp';
import {
  createValuationGuide,
  deleteValuationGuide,
  getValuationGuides,
  getValuationRequests,
  seedValuationGuides,
  updateValuationGuide,
  updateValuationRequest,
  uploadValuationPhotosAdmin,
  type ValuationGuide,
  type ValuationRequestAdmin,
} from '@/lib/api';

const STATUS_AR: Record<string, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  inspection: 'فحص',
  offered: 'عرض نهائي',
  accepted: 'مقبول',
  declined: 'مرفوض',
  expired: 'منتهي',
};

const CONDITION_AR: Record<string, string> = {
  excellent: 'ممتازة',
  good: 'جيدة',
  fair: 'متوسطة',
  poor: 'تحتاج صيانة',
};

const FUEL_AR: Record<string, string> = {
  petrol: 'بنزين',
  diesel: 'ديزل',
  hybrid: 'هايبرد',
  electric: 'كهرباء',
};
const TRANS_AR: Record<string, string> = {
  auto: 'أوتوماتيك',
  manual: 'عادي',
  cvt: 'CVT',
};

export default function ValuationAdminPage() {
  const [tab, setTab] = useState<'requests' | 'guides'>('requests');
  const [requests, setRequests] = useState<ValuationRequestAdmin[]>([]);
  const [guides, setGuides] = useState<ValuationGuide[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingInspection, setUploadingInspection] = useState(false);
  const inspectionInputRef = useRef<HTMLInputElement>(null);
  const lightbox = usePhotoLightbox();
  const [guideForm, setGuideForm] = useState({
    makeName: '',
    modelName: '',
    yearFrom: new Date().getFullYear() - 3,
    yearTo: new Date().getFullYear(),
    marketPrice: 15000,
    notes: '',
  });

  const load = useCallback(async () => {
    setError('');
    try {
      const [r, g] = await Promise.all([
        getValuationRequests(statusFilter || undefined),
        getValuationGuides(),
      ]);
      setRequests(r.data);
      setGuides(g);
    } catch {
      setError('تعذّر تحميل بيانات التقييم');
    }
  }, [statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleStatus(id: string, status: string) {
    try {
      await updateValuationRequest(id, { status });
      await load();
    } catch {
      setError('تعذّر تحديث الحالة');
    }
  }

  async function handleFinalOffer(id: string, value: string, notify = false) {
    const n = Number(value);
    if (!n) return;
    const req = requests.find((x) => x.id === id);
    try {
      await updateValuationRequest(id, { status: 'offered', finalOffer: n });
      await load();
      if (notify && req) {
        openValuationWhatsApp({ ...req, finalOffer: n }, 'offered', n);
      }
    } catch {
      setError('تعذّر حفظ العرض النهائي');
    }
  }

  async function handleStatusAndWhatsApp(r: ValuationRequestAdmin, status: ValuationWaStatus) {
    try {
      const patch: { status: string; finalOffer?: number } = { status };
      if (status === 'offered' && r.finalOffer == null) {
        patch.finalOffer = r.estimateMid;
      }
      await updateValuationRequest(r.id, patch);
      await load();
      openValuationWhatsApp(
        { ...r, status, finalOffer: patch.finalOffer ?? r.finalOffer },
        status,
        patch.finalOffer ?? r.finalOffer ?? undefined,
      );
    } catch {
      setError('تعذّر تحديث الحالة وإرسال واتساب');
    }
  }

  async function handleUploadInspection(r: ValuationRequestAdmin, fileList: FileList | null) {
    if (!fileList?.length) return;
    setUploadingInspection(true);
    setError('');
    try {
      const uploaded = await uploadValuationPhotosAdmin(Array.from(fileList));
      const urls = uploaded.files.map((f) => f.url);
      const next = [...(r.inspectionImages ?? []), ...urls];
      await updateValuationRequest(r.id, { inspectionImages: next });
      await load();
    } catch {
      setError('تعذّر رفع صور الفحص');
    } finally {
      setUploadingInspection(false);
      if (inspectionInputRef.current) inspectionInputRef.current.value = '';
    }
  }

  async function handleCreateGuide(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createValuationGuide(guideForm);
      setGuideForm({
        makeName: '',
        modelName: '',
        yearFrom: new Date().getFullYear() - 3,
        yearTo: new Date().getFullYear(),
        marketPrice: 15000,
        notes: '',
      });
      await load();
    } catch {
      setError('تعذّر إضافة السعر المرجعي');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleGuide(g: ValuationGuide) {
    try {
      await updateValuationGuide(g.id, { active: !g.active });
      await load();
    } catch {
      setError('تعذّر تحديث الدليل');
    }
  }

  async function handleDeleteGuide(id: string) {
    if (!confirm('حذف هذا السعر المرجعي؟')) return;
    try {
      await deleteValuationGuide(id);
      await load();
    } catch {
      setError('تعذّر الحذف');
    }
  }

  async function handleSeed() {
    try {
      const res = await seedValuationGuides();
      alert(res.message ?? `تمت إضافة ${res.seeded} أسعار`);
      await load();
    } catch {
      setError('تعذّر زرع الأسعار الافتراضية');
    }
  }

  return (
    <AdminShell
      title="التقييم والاستبدال"
      actions={
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <RefreshCw className="h-4 w-4" />
          تحديث
        </button>
      }
    >
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-5 flex gap-2">
        {(
          [
            ['requests', 'طلبات التقييم'],
            ['guides', 'جدول الأسعار المرجعية'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === key ? 'bg-primary text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['', 'الكل'],
                ['new', 'جديد'],
                ['contacted', 'تواصل'],
                ['inspection', 'فحص'],
                ['offered', 'عرض'],
                ['accepted', 'مقبول'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k || 'all'}
                type="button"
                onClick={() => setStatusFilter(k)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  statusFilter === k
                    ? 'bg-primary text-white'
                    : 'border border-slate-200 bg-white text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {requests.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-slate-400">
              لا طلبات بعد
            </div>
          )}

          <div className="space-y-3">
            {requests.map((r) => {
              const open = openId === r.id;
              const exterior = r.exteriorImages ?? [];
              const interior = r.interiorImages ?? [];
              const inspection = r.inspectionImages ?? [];
              const allGallery: GalleryItem[] = [
                ...exterior.map((url) => ({ url, label: 'خارج' })),
                ...interior.map((url) => ({ url, label: 'داخل' })),
                ...inspection.map((url) => ({ url, label: 'فحص' })),
              ];
              const cover = exterior[0] || interior[0] || inspection[0];
              return (
                <article
                  key={r.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : r.id)}
                    className="flex w-full items-start gap-3 p-4 text-start hover:bg-slate-50"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cover} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-slate-400">
                          بلا صور
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900">
                          {r.makeName} {r.modelName} {r.year}
                          {r.trimName ? ` · ${r.trimName}` : ''}
                        </p>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {STATUS_AR[r.status] ?? r.status}
                        </span>
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {allGallery.length} صورة
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {r.fullName} · <span dir="ltr">{r.phone}</span>
                        {r.city ? ` · ${r.city}` : ''}
                      </p>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-800">
                        تقدير: {r.estimateLow.toLocaleString('en-US')} –{' '}
                        {r.estimateHigh.toLocaleString('en-US')} د.ا
                        <span className="ms-2 text-xs font-normal text-slate-500">
                          {r.mileage.toLocaleString('en-US')} km ·{' '}
                          {CONDITION_AR[r.condition] ?? r.condition}
                          {r.hasAccident ? ' · حادث' : ''}
                        </span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-primary">
                      {open ? 'إخفاء' : 'تفاصيل'}
                    </span>
                  </button>

                  {open && (
                    <div className="space-y-4 border-t border-slate-100 bg-slate-50/70 p-4">
                      <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <Detail label="الوقود" value={FUEL_AR[r.fuelType || ''] || r.fuelType} />
                        <Detail
                          label="ناقل الحركة"
                          value={TRANS_AR[r.transmission || ''] || r.transmission}
                        />
                        <Detail label="الهيكل" value={r.bodyType} />
                        <Detail label="لون خارجي" value={r.colorExterior} />
                        <Detail label="لون داخلي" value={r.colorInterior} />
                        <Detail label="لوحة" value={r.plateNumber} />
                        <Detail label="شاصي" value={r.vin} />
                        <Detail label="مفاتيح" value={String(r.keysCount ?? 1)} />
                        <Detail
                          label="استبدال إلى"
                          value={
                            r.tradeInCar
                              ? `${r.tradeInCar.title} (${r.tradeInCar.cashPrice.toLocaleString('en-US')} د.ا)`
                              : '—'
                          }
                        />
                      </div>
                      {r.notes && (
                        <p className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                          <span className="font-semibold">ملاحظات الزبون: </span>
                          {r.notes}
                        </p>
                      )}

                      <ValuationPhotoStrip
                        title="صور الخارج"
                        urls={exterior}
                        onOpenAt={(i) => lightbox.open(allGallery, i)}
                      />
                      <ValuationPhotoStrip
                        title="صور الداخل"
                        urls={interior}
                        onOpenAt={(i) => lightbox.open(allGallery, exterior.length + i)}
                      />
                      <div>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-500">
                            صور الفحص ({inspection.length})
                          </p>
                          <button
                            type="button"
                            disabled={uploadingInspection}
                            onClick={() => inspectionInputRef.current?.click()}
                            className="inline-flex items-center gap-1 rounded-lg border border-primary/30 px-2.5 py-1 text-xs font-bold text-primary disabled:opacity-50"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            {uploadingInspection ? 'جاري الرفع…' : 'إضافة صورة فحص'}
                          </button>
                          <input
                            ref={inspectionInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => void handleUploadInspection(r, e.target.files)}
                          />
                        </div>
                        <ValuationPhotoStrip
                          urls={inspection}
                          onOpenAt={(i) =>
                            lightbox.open(allGallery, exterior.length + interior.length + i)
                          }
                        />
                      </div>

                      <div className="space-y-3 border-t border-slate-200 pt-3">
                        <p className="text-xs font-bold text-slate-600">
                          ردود واتساب جاهزة (تحفظ الحالة وتفتح الرسالة)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {WA_STATUS_BUTTONS.map((b) => (
                            <button
                              key={b.key}
                              type="button"
                              onClick={() => void handleStatusAndWhatsApp(r, b.key)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                                b.key === 'declined'
                                  ? 'border-red-200 text-red-600'
                                  : b.key === 'offered' || b.key === 'accepted'
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                    : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              {b.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-end gap-3">
                          <label className="space-y-1 text-xs font-semibold text-slate-600">
                            الحالة
                            <select
                              className="block rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                              value={r.status}
                              onChange={(e) => void handleStatus(r.id, e.target.value)}
                            >
                              {Object.entries(STATUS_AR).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </label>
                          <form
                            className="flex flex-wrap items-end gap-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              const fd = new FormData(e.currentTarget);
                              const offer = String(fd.get('offer') || '');
                              const notify = (e.nativeEvent as SubmitEvent).submitter
                                ? ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)
                                    .value === '1'
                                : fd.get('notify') === '1';
                              void handleFinalOffer(r.id, offer, notify);
                            }}
                          >
                            <label className="space-y-1 text-xs font-semibold text-slate-600">
                              عرض نهائي (د.ا)
                              <input
                                name="offer"
                                type="number"
                                defaultValue={r.finalOffer ?? r.estimateMid}
                                className="block w-32 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                              />
                            </label>
                            <button
                              type="submit"
                              name="notify"
                              value="0"
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700"
                            >
                              حفظ فقط
                            </button>
                            <button
                              type="submit"
                              name="notify"
                              value="1"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white"
                            >
                              <MessageCircle className="h-4 w-4" />
                              حفظ وأرسل واتساب
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'guides' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-semibold text-slate-700">الأسعار المرجعية ({guides.length})</p>
              <button
                type="button"
                onClick={() => void handleSeed()}
                className="text-xs font-bold text-primary hover:underline"
              >
                زرع أسعار افتراضية
              </button>
            </div>
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-start">الماركة / الموديل</th>
                  <th className="px-3 py-2 text-start">السنوات</th>
                  <th className="px-3 py-2 text-start">سعر السوق</th>
                  <th className="px-3 py-2 text-start">نشط</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {guides.map((g) => (
                  <tr key={g.id} className="border-t border-slate-100">
                    <td className="px-3 py-3 font-medium">
                      {g.makeName} {g.modelName}
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {g.yearFrom}–{g.yearTo}
                    </td>
                    <td className="px-3 py-3 font-semibold tabular-nums">
                      {g.marketPrice.toLocaleString('en-US')} د.ا
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleGuide(g)}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          g.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {g.active ? 'نشط' : 'متوقف'}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => void handleDeleteGuide(g.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleCreateGuide}
            className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Plus className="h-4 w-4" />
              إضافة سعر مرجعي
            </h2>
            <input
              required
              placeholder="الماركة (Toyota)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={guideForm.makeName}
              onChange={(e) => setGuideForm({ ...guideForm, makeName: e.target.value })}
            />
            <input
              required
              placeholder="الموديل (Corolla)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={guideForm.modelName}
              onChange={(e) => setGuideForm({ ...guideForm, modelName: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                placeholder="من سنة"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={guideForm.yearFrom}
                onChange={(e) => setGuideForm({ ...guideForm, yearFrom: Number(e.target.value) })}
              />
              <input
                type="number"
                required
                placeholder="إلى سنة"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={guideForm.yearTo}
                onChange={(e) => setGuideForm({ ...guideForm, yearTo: Number(e.target.value) })}
              />
            </div>
            <input
              type="number"
              required
              placeholder="سعر السوق (د.ا)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={guideForm.marketPrice}
              onChange={(e) => setGuideForm({ ...guideForm, marketPrice: Number(e.target.value) })}
            />
            <textarea
              placeholder="ملاحظات"
              rows={2}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={guideForm.notes}
              onChange={(e) => setGuideForm({ ...guideForm, notes: e.target.value })}
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ…' : 'حفظ السعر'}
            </button>
            <p className="text-[11px] leading-relaxed text-slate-500">
              عرض الاستبدال ≈ سعر السوق × عامل الحالة × عامل الممشى × 88٪ (هامش المعرض 12٪).
            </p>
          </form>
        </div>
      )}

      {lightbox.state && (
        <ValuationPhotoLightbox
          items={lightbox.state.items}
          index={lightbox.state.index}
          onClose={lightbox.close}
          onIndexChange={lightbox.setIndex}
        />
      )}
    </AdminShell>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
      <p className="text-[10px] font-bold text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-800">{value || '—'}</p>
    </div>
  );
}
