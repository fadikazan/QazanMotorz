'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import { VisibilityToggle } from '@/components/visibility-toggle';
import {
  createPlateAdmin,
  getCatalogVisibilityAdmin,
  getPlatesAdmin,
  updateCatalogVisibilityAdmin,
  updatePlateAdmin,
  type AdminPremiumPlate,
} from '@/lib/api';

const emptyForm = {
  number: '',
  price: '',
  discountType: 'percent' as 'percent' | 'fixed',
  discountValue: '8',
};

export default function PlatesAdminPage() {
  const [plates, setPlates] = useState<AdminPremiumPlate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [catalogPlatesVisible, setCatalogPlatesVisible] = useState(true);
  const [togglingCatalog, setTogglingCatalog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, catalog] = await Promise.all([
        getPlatesAdmin(),
        getCatalogVisibilityAdmin().catch(() => ({ cars: true, plates: true })),
      ]);
      setPlates(list);
      setCatalogPlatesVisible(catalog.plates !== false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحميل الأرقام');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError('');
    setSuccess('');
    try {
      const created = await createPlateAdmin({
        number: form.number.trim(),
        price: Number(form.price) || 0,
        discountType: form.discountType,
        discountValue: Number(form.discountValue) || 0,
        isActive: true,
      });
      setPlates((list) => [...list, created]);
      setForm(emptyForm);
      setSuccess(`تمت إضافة الرقم ${created.number}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إضافة الرقم');
    } finally {
      setCreating(false);
    }
  }

  async function save(plate: AdminPremiumPlate) {
    setSavingId(plate.id);
    setError('');
    setSuccess('');
    try {
      const updated = await updatePlateAdmin(plate.id, {
        price: Number(plate.price),
        discountType: plate.discountType,
        discountValue: Number(plate.discountValue),
        isActive: plate.isActive,
        isSold: plate.isSold,
      });
      setPlates((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      setSuccess(`تم حفظ ${updated.number}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ');
    } finally {
      setSavingId(null);
    }
  }

  function patchLocal(id: string, patch: Partial<AdminPremiumPlate>) {
    setPlates((list) =>
      list.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );
  }

  async function togglePlateVisibility(plate: AdminPremiumPlate) {
    const next = !plate.isActive;
    setTogglingId(plate.id);
    setError('');
    setSuccess('');
    try {
      const updated = await updatePlateAdmin(plate.id, { isActive: next });
      setPlates((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تغيير الظهور على الموقع');
    } finally {
      setTogglingId(null);
    }
  }

  async function toggleCatalogPlates() {
    const next = !catalogPlatesVisible;
    setTogglingCatalog(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateCatalogVisibilityAdmin({ plates: next });
      setCatalogPlatesVisible(updated.plates !== false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إخفاء/إظهار قسم الأرقام');
    } finally {
      setTogglingCatalog(false);
    }
  }

  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">الأرقام المميزة</h1>
        <p className="mt-1 text-sm text-slate-500">
          أضف أرقاماً للبيع، وحدّد خصم الباقة لكل رقم (نسبة أو مبلغ ثابت) — يظهر على صفحة كل سيارة.
        </p>
      </div>

      <div
        className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
          catalogPlatesVisible
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-slate-300 bg-slate-100'
        }`}
      >
        <div>
          <p className="text-sm font-bold text-slate-900">كل الأرقام على الموقع</p>
          <p className="text-xs text-slate-500">
            إخفاء قسم الأرقام بالكامل عن الزوار دون تغيير كل رقم على حدة.
          </p>
        </div>
        <VisibilityToggle
          visible={catalogPlatesVisible}
          busy={togglingCatalog}
          onToggle={() => void toggleCatalogPlates()}
        />
      </div>

      <form
        onSubmit={handleCreate}
        className="mb-6 grid gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Plus className="h-4 w-4 text-primary" />
            إضافة رقم جديد للبيع
          </h2>
        </div>
        <label className="block text-xs font-semibold text-slate-600">
          الرقم
          <input
            required
            dir="ltr"
            placeholder="12-2122"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900"
            value={form.number}
            onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          السعر (د.ا)
          <input
            required
            type="number"
            min={0}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          نوع الخصم
          <select
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={form.discountType}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                discountType: e.target.value as 'percent' | 'fixed',
              }))
            }
          >
            <option value="percent">نسبة %</option>
            <option value="fixed">مبلغ ثابت</option>
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          قيمة الخصم
          <input
            type="number"
            min={0}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={form.discountValue}
            onChange={(e) =>
              setForm((f) => ({ ...f, discountValue: e.target.value }))
            }
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'جاري الإضافة…' : 'إضافة الرقم'}
          </button>
        </div>
      </form>

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">الرقم</th>
                <th className="px-3 py-3 text-start font-semibold">السعر</th>
                <th className="px-3 py-3 text-start font-semibold">نوع الخصم</th>
                <th className="px-3 py-3 text-start font-semibold">قيمة الخصم</th>
                <th className="px-3 py-3 text-start font-semibold">التوفير</th>
                <th className="px-3 py-3 text-start font-semibold">الحالة</th>
                <th className="px-3 py-3 text-start font-semibold" />
              </tr>
            </thead>
            <tbody>
              {plates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                    لا توجد أرقام بعد — أضف أول رقم من النموذج أعلاه.
                  </td>
                </tr>
              ) : (
                plates.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-bold text-slate-900" dir="ltr">
                      {p.number}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="w-28 rounded-lg border border-slate-200 px-2 py-1.5"
                        value={p.price}
                        onChange={(e) =>
                          patchLocal(p.id, { price: Number(e.target.value) || 0 })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="rounded-lg border border-slate-200 px-2 py-1.5"
                        value={p.discountType}
                        onChange={(e) =>
                          patchLocal(p.id, {
                            discountType: e.target.value as 'percent' | 'fixed',
                          })
                        }
                      >
                        <option value="percent">نسبة %</option>
                        <option value="fixed">مبلغ ثابت</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                        value={p.discountValue}
                        onChange={(e) =>
                          patchLocal(p.id, {
                            discountValue: Number(e.target.value) || 0,
                          })
                        }
                      />
                      <span className="ms-1 text-xs text-slate-400">
                        {p.discountType === 'percent' ? '%' : 'د.ا'}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-semibold text-teal-700">
                      {Number(p.discountAmount || 0).toLocaleString('en-US')} د.ا
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <VisibilityToggle
                          visible={p.isActive}
                          busy={togglingId === p.id}
                          onToggle={() => void togglePlateVisibility(p)}
                        />
                        <label className="inline-flex items-center gap-1 text-xs">
                          <input
                            type="checkbox"
                            checked={p.isSold}
                            onChange={(e) =>
                              patchLocal(p.id, { isSold: e.target.checked })
                            }
                          />
                          مباع
                        </label>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        disabled={savingId === p.id}
                        onClick={() => void save(p)}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                      >
                        {savingId === p.id ? '…' : 'حفظ'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
