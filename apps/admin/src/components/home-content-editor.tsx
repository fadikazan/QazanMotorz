'use client';

import { useEffect, useState } from 'react';
import { Check, Type } from 'lucide-react';
import { VisibilityToggle } from '@/components/visibility-toggle';
import { getHomeContentAdmin, updateHomeContentAdmin, type HomeContent } from '@/lib/api';

const DEFAULTS = {
  heroTitle: 'سيارتك الجاية، بسعر واضح ومعاينة على موعدك',
  valuesEyebrow: 'وعد قازان',
  valuesTitle: 'قازان موتورز تعني ثقة',
  values: [
    { title: 'اختيار واسع', desc: 'مخزون متنوع من السيارات — حسب احتياجك وميزانيتك.' },
    { title: 'شفافية كاملة', desc: 'مواصفات واضحة وحالة السيارة بدون مفاجآت.' },
    { title: 'أسعار عادلة', desc: 'أسعار مرتبطة بحالة السيارة والسوق لصالح الطرفين.' },
    { title: 'خدمة أولاً', desc: 'من المعاينة حتى التسليم — ومتابعة ما بعد الشراء.' },
  ],
};

const withDefaults = (c: HomeContent): HomeContent => ({
  heroTitle: c.heroTitle || DEFAULTS.heroTitle,
  valuesVisible: c.valuesVisible,
  valuesEyebrow: c.valuesEyebrow || DEFAULTS.valuesEyebrow,
  valuesTitle: c.valuesTitle || DEFAULTS.valuesTitle,
  values: DEFAULTS.values.map((d, i) => ({
    title: c.values[i]?.title || d.title,
    desc: c.values[i]?.desc || d.desc,
    visible: c.values[i]?.visible !== false,
  })),
});

const field =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400';

export function HomeContentEditor() {
  const [content, setContent] = useState<HomeContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getHomeContentAdmin()
      .then((c) => setContent(withDefaults(c)))
      .catch((err) => setError(err instanceof Error ? err.message : 'تعذّر تحميل نصوص الرئيسية'));
  }, []);

  function patch(next: Partial<HomeContent>) {
    setSaved(false);
    setContent((c) => (c ? { ...c, ...next } : c));
  }

  function patchValue(i: number, next: Partial<HomeContent['values'][number]>) {
    if (!content) return;
    patch({ values: content.values.map((v, j) => (j === i ? { ...v, ...next } : v)) });
  }

  async function save(next = content) {
    if (!next) return;
    setSaving(true);
    setError('');
    try {
      setContent(withDefaults(await updateHomeContentAdmin(next)));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ النصوص');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
            <Type className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">نصوص الرئيسية و«وعد قازان»</h2>
            <p className="text-sm text-slate-500">عدّل النص واضغط حفظ. الحقل الفارغ يرجع للنص الأصلي.</p>
          </div>
        </div>
        {content && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            {saved && <Check className="h-4 w-4" />}
            {saving ? 'جاري الحفظ…' : saved ? 'تم الحفظ' : 'حفظ النصوص'}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {!content ? (
        !error && <p className="mt-4 text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="mt-5 space-y-5">
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-slate-700">عنوان صورة الواجهة</span>
            <input
              className={field}
              value={content.heroTitle}
              maxLength={160}
              onChange={(e) => patch({ heroTitle: e.target.value })}
            />
          </label>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-slate-900">قسم «وعد قازان»</h3>
              <VisibilityToggle
                visible={content.valuesVisible}
                busy={saving}
                onToggle={() => void save({ ...content, valuesVisible: !content.valuesVisible })}
              />
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-slate-600">العنوان الصغير</span>
                <input
                  className={field}
                  value={content.valuesEyebrow}
                  maxLength={60}
                  onChange={(e) => patch({ valuesEyebrow: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-slate-600">العنوان الرئيسي</span>
                <input
                  className={field}
                  value={content.valuesTitle}
                  maxLength={120}
                  onChange={(e) => patch({ valuesTitle: e.target.value })}
                />
              </label>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {content.values.map((v, i) => (
                <div key={i} className={`rounded-xl border p-3 ${v.visible ? 'border-slate-200' : 'border-slate-200 bg-slate-50 opacity-70'}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-500">البطاقة {i + 1}</span>
                    <VisibilityToggle
                      visible={v.visible}
                      busy={saving}
                      onToggle={() =>
                        void save({
                          ...content,
                          values: content.values.map((x, j) => (j === i ? { ...x, visible: !x.visible } : x)),
                        })
                      }
                    />
                  </div>
                  <input
                    className={`${field} font-bold`}
                    value={v.title}
                    maxLength={80}
                    onChange={(e) => patchValue(i, { title: e.target.value })}
                  />
                  <textarea
                    className={`${field} mt-2 min-h-[70px] resize-y`}
                    value={v.desc}
                    maxLength={300}
                    onChange={(e) => patchValue(i, { desc: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
