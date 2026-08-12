'use client';

import { BUNDLE_PLATE_OPTIONS } from '@/lib/bundle-plate-options';

export type BundleFormSlice = {
  bundleActive: boolean;
  bundlePlateId: string;
  bundlePlateNumber: string;
  bundlePlatePrice: number;
  bundlePrice: number;
};

type Props = {
  form: BundleFormSlice;
  cashPrice: number;
  onChange: (patch: Partial<BundleFormSlice>) => void;
};

/** حقول باقة سيارة + رقم مميز */
export function BundleFields({ form, cashPrice, onChange }: Props) {
  const separateTotal = Number(cashPrice || 0) + Number(form.bundlePlatePrice || 0);
  const saveAmount =
    form.bundleActive && form.bundlePrice > 0
      ? Math.max(0, separateTotal - Number(form.bundlePrice))
      : 0;

  function selectPlate(plateId: string) {
    if (!plateId) {
      onChange({
        bundlePlateId: '',
        bundlePlateNumber: '',
        bundlePlatePrice: 0,
        bundlePrice: 0,
      });
      return;
    }
    const plate = BUNDLE_PLATE_OPTIONS.find((p) => p.id === plateId);
    if (!plate) return;
    const suggested = Math.max(
      0,
      Number(cashPrice || 0) + plate.price - Math.min(1500, Math.round(plate.price * 0.08)),
    );
    onChange({
      bundlePlateId: plate.id,
      bundlePlateNumber: plate.number,
      bundlePlatePrice: plate.price,
      bundlePrice: suggested,
      bundleActive: true,
    });
  }

  return (
    <div className="sm:col-span-2 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-800">رقم مفضّل للباقة (اختياري)</h3>
          <p className="text-xs text-slate-500">
            الأرقام متاحة تلقائياً لكل السيارات من صفحة «الأرقام المميزة». هنا تختار رقماً يظهر أولاً
            فقط.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={form.bundleActive}
            onChange={(e) => onChange({ bundleActive: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300"
          />
          تفعيل الباقة
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-600">الرقم المميز</span>
          <select
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            value={form.bundlePlateId}
            onChange={(e) => selectPlate(e.target.value)}
            disabled={!form.bundleActive}
          >
            <option value="">— اختر رقماً —</option>
            {BUNDLE_PLATE_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.number} — {p.price.toLocaleString('en-US')} د.ا
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-600">سعر الباقة (د.ا)</span>
          <input
            type="number"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            value={form.bundlePrice || ''}
            disabled={!form.bundleActive || !form.bundlePlateId}
            onChange={(e) => onChange({ bundlePrice: Number(e.target.value) || 0 })}
          />
        </label>
      </div>

      {form.bundleActive && form.bundlePlateId && (
        <div className="mt-3 grid gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 sm:grid-cols-3">
          <p>
            السيارة:{' '}
            <strong className="text-slate-800">{Number(cashPrice || 0).toLocaleString('en-US')}</strong>
          </p>
          <p>
            الرقم ({form.bundlePlateNumber}):{' '}
            <strong className="text-slate-800">
              {Number(form.bundlePlatePrice || 0).toLocaleString('en-US')}
            </strong>
          </p>
          <p>
            توفير العميل:{' '}
            <strong className="text-teal-700">{saveAmount.toLocaleString('en-US')} د.ا</strong>
          </p>
        </div>
      )}
    </div>
  );
}
