'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  BatteryCharging,
  Building2,
  Calculator,
  Car,
  Hash,
  Info,
  Landmark,
  Package,
  Tag,
} from 'lucide-react';
import { VisibilityToggle } from '@/components/visibility-toggle';
import {
  getCatalogVisibilityAdmin,
  updateCatalogVisibilityAdmin,
  type CatalogVisibility,
} from '@/lib/api';

type SectionKey = keyof CatalogVisibility;

const SECTIONS: Array<{ key: SectionKey; title: string; desc: string; icon: typeof Car }> = [
  { key: 'cars', title: 'السيارات', desc: 'المخزون وصفحات السيارات والمقارنة والمحفوظات والحجز.', icon: Car },
  { key: 'plates', title: 'الأرقام المميزة', desc: 'صفحة الأرقام وتبويبها في البحث وأرقام الهدية مع السيارات.', icon: Hash },
  { key: 'showrooms', title: 'معلومات المعرض', desc: 'العنوان وساعات الدوام ومكان المعاينة.', icon: Building2 },
  { key: 'financing', title: 'التمويل', desc: 'صفحة التمويل وزر طلب التمويل على السيارات.', icon: Landmark },
  { key: 'valuation', title: 'تقييم السيارة', desc: 'صفحة تقييم سيارتك.', icon: Calculator },
  { key: 'charging', title: 'نقاط الشحن', desc: 'صفحة نقاط شحن السيارات الكهربائية.', icon: BatteryCharging },
  { key: 'wholesale', title: 'الجملة', desc: 'صفحة البيع بالجملة.', icon: Package },
  { key: 'sell', title: 'بِع سيارتك', desc: 'صفحة بيع السيارة وزرها في الرئيسية.', icon: Tag },
  { key: 'homeInfo', title: 'معلومات الرئيسية', desc: '«وعد قازان» والأقسام السريعة وشريط الثقة.', icon: Info },
];

export function SiteSectionsPanel() {
  const [sections, setSections] = useState<CatalogVisibility | null>(null);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<SectionKey | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      setSections(await getCatalogVisibilityAdmin());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحميل أقسام الموقع');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(key: SectionKey) {
    if (!sections) return;
    setBusyKey(key);
    setError('');
    try {
      setSections(await updateCatalogVisibilityAdmin({ [key]: !sections[key] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ الإعداد');
    } finally {
      setBusyKey(null);
    }
  }

  const allHidden = sections != null && !sections.cars && !sections.plates;

  return (
    <section className="mb-8">
      <h2 className="text-lg font-bold text-slate-900">أقسام الموقع</h2>
      <p className="mt-1 text-sm text-slate-500">
        أخفِ أي قسم فيختفي من القائمة والرئيسية وتُغلق صفحاته. إخفاء السيارات والأرقام معاً يعرض واجهة فاخرة بالشعار فقط.
      </p>
      {allHidden && (
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          الرئيسية الآن تعرض الشعار فقط.
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {!sections ? (
        !error && <p className="mt-3 text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SECTIONS.map(({ key, title, desc, icon: Icon }) => {
            const visible = sections[key];
            return (
              <article
                key={key}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div
                  className={`rounded-xl p-2.5 ${
                    visible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-slate-900">{title}</h3>
                    <VisibilityToggle visible={visible} busy={busyKey === key} onToggle={() => void toggle(key)} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
