'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import {
  createMake,
  deleteMake,
  getMakes,
  updateMake,
  uploadMakeLogo,
  type MakeOption,
} from '@/lib/api';

function logoSrc(logo?: string | null) {
  if (!logo) return '';
  if (logo.startsWith('http') || logo.startsWith('/uploads/')) {
    const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/v1\/?$/, '') || 'http://localhost:4000';
    if (logo.startsWith('/uploads/')) return `${api}${logo}`;
    return logo;
  }
  // ملفات /brand/makes من تطبيق الأدمن نفسه
  return logo;
}

export function MakesAdminPanel({ reloadToken = 0 }: { reloadToken?: number }) {
  const [makes, setMakes] = useState<MakeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ id: '', name: '', logo: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getMakes();
      setMakes(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحميل الماركات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, reloadToken]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return makes;
    return makes.filter((m) => m.name.toLowerCase().includes(s));
  }, [makes, q]);

  const withLogo = makes.filter((m) => m.logo).length;

  function reset() {
    setForm({ id: '', name: '', logo: '' });
  }

  function edit(m: MakeOption) {
    setForm({ id: m.id, name: m.name, logo: m.logo || '' });
  }

  async function handleLogo(file: File | null) {
    if (!file) return;
    try {
      const up = await uploadMakeLogo(file);
      setForm((f) => ({ ...f, logo: up.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الشعار');
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError('');
    try {
      if (form.id) {
        await updateMake(form.id, {
          name: form.name.trim(),
          logo: form.logo || null,
        });
      } else {
        await createMake({
          name: form.name.trim(),
          logo: form.logo || undefined,
        });
      }
      reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string, name: string) {
    if (!confirm(`حذف الماركة «${name}»؟`)) return;
    setError('');
    try {
      await deleteMake(id);
      if (form.id === id) reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحذف');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">ماركات السيارات</h2>
          <p className="text-xs text-slate-500">
            {makes.length} ماركة · {withLogo} بشعار · أدخل الاسم والشعار لكل نوع
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          تحديث
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن ماركة…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-3 ps-9 text-sm"
            />
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">جاري التحميل…</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((m) => {
                const src = logoSrc(m.logo);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => edit(m)}
                    className={`flex items-center gap-3 rounded-2xl border bg-white p-3 text-start shadow-sm transition hover:border-primary/40 ${
                      form.id === m.id ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200'
                    }`}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-slate-50">
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt={m.name} className="h-10 w-10 object-contain" />
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400">بدون</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-slate-900">{m.name}</span>
                      <span className="text-[11px] text-slate-500">
                        {m.models?.length ?? 0} موديل
                        {!m.logo ? ' · بلا شعار' : ''}
                      </span>
                    </span>
                  </button>
                );
              })}
              {!filtered.length && (
                <p className="col-span-full rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
                  لا نتائج
                </p>
              )}
            </div>
          )}
        </div>

        <form onSubmit={save} className="h-fit rounded-2xl border bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 font-bold">
            <Plus className="h-4 w-4 text-primary" />
            {form.id ? 'تعديل ماركة' : 'إضافة ماركة'}
          </h3>

          <label className="mb-3 block text-sm">
            <span className="mb-1 block font-medium text-slate-600">اسم الماركة</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
              placeholder="مثال: Toyota"
            />
          </label>

          <label className="mb-3 block text-sm">
            <span className="mb-1 block font-medium text-slate-600">الشعار</span>
            <input
              type="file"
              accept="image/*,.svg"
              onChange={(e) => void handleLogo(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>

          {form.logo && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border bg-slate-50 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc(form.logo)}
                alt=""
                className="h-14 w-14 object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-slate-500" dir="ltr">
                  {form.logo}
                </p>
                <button
                  type="button"
                  className="mt-1 text-xs font-semibold text-red-600"
                  onClick={() => setForm((f) => ({ ...f, logo: '' }))}
                >
                  إزالة الشعار
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ…' : form.id ? 'حفظ التعديل' : 'إضافة'}
            </button>
            {form.id && (
              <>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-xl border px-4 py-2 text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => void remove(form.id, form.name)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  حذف
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
