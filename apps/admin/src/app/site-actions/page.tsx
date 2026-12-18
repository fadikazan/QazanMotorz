'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  CreditCard,
  FileText,
  Landmark,
} from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import { VisibilityToggle } from '@/components/visibility-toggle';
import { HomeHeroPicker } from '@/components/home-hero-picker';
import { SiteSectionsPanel } from '@/components/site-sections-panel';
import { HomeContentEditor } from '@/components/home-content-editor';
import {
  getSiteActionFeaturesAdmin,
  updateSiteActionFeaturesAdmin,
  type SiteActionFeatures,
} from '@/lib/api';

const FEATURES: Array<{
  key: keyof SiteActionFeatures;
  title: string;
  desc: string;
  icon: typeof CreditCard;
}> = [
  {
    key: 'booking',
    title: 'حجز موعد معاينة',
    desc: 'زر «احجز معاينة» على صفحة السيارة.',
    icon: CalendarCheck,
  },
  {
    key: 'catalogPdf',
    title: 'تحميل الملف PDF',
    desc: 'زر تحميل كتالوج/عرض السعر PDF.',
    icon: FileText,
  },
  {
    key: 'deposit',
    title: 'دفع عربون',
    desc: 'زر «ادفع عربوناً» لحجز السيارة.',
    icon: CreditCard,
  },
  {
    key: 'financing',
    title: 'طلب تمويل',
    desc: 'زر طلب التمويل وقسم عروض البنوك الإسلامية.',
    icon: Landmark,
  },
];

const DEFAULTS: SiteActionFeatures = {
  booking: true,
  catalogPdf: true,
  deposit: true,
  financing: true,
};

export default function SiteActionsPage() {
  const [features, setFeatures] = useState<SiteActionFeatures>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<keyof SiteActionFeatures | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setFeatures(await getSiteActionFeaturesAdmin());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحميل الإعدادات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(key: keyof SiteActionFeatures) {
    const next = !features[key];
    setBusyKey(key);
    setError('');
    try {
      const updated = await updateSiteActionFeaturesAdmin({ [key]: next });
      setFeatures(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ الإعداد');
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">التحكم في الواجهة</h1>
        <p className="mt-1 text-sm text-slate-500">
          أقسام الموقع ونصوص الرئيسية وصورتها وأزرار الطلبات على صفحات السيارات — يظهر التغيير فوراً للزوار بعد التحديث.
        </p>
      </div>

      <SiteSectionsPanel />

      <HomeContentEditor />

      <HomeHeroPicker />

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            const visible = features[f.key];
            return (
              <article
                key={f.key}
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
                    <h2 className="font-bold text-slate-900">{f.title}</h2>
                    <VisibilityToggle
                      visible={visible}
                      busy={busyKey === f.key}
                      onToggle={() => void toggle(f.key)}
                    />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
