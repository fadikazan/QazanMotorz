'use client';

import { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import {
  getCarsAdmin,
  getHomeHeroAdmin,
  updateHomeHeroAdmin,
  type CarListItem,
} from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://qazanmotors.com';

/** اختيار السيارة التي تظهر صورتها أول الصفحة الرئيسية */
export function HomeHeroPicker() {
  const [cars, setCars] = useState<CarListItem[]>([]);
  const [carId, setCarId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    void Promise.all([getCarsAdmin({ limit: '100', status: 'available' }), getHomeHeroAdmin()])
      .then(([list, hero]) => {
        setCars(list.data.filter((c) => c.cover));
        setCarId(hero.carId);
      })
      .catch(() => setMessage('تعذّر تحميل السيارات'));
  }, []);

  async function choose(id: string | null) {
    setSaving(true);
    setMessage('');
    try {
      const res = await updateHomeHeroAdmin(id);
      setCarId(res.carId);
      setMessage('تم الحفظ — تظهر على الرئيسية فوراً');
    } catch {
      setMessage('تعذّر الحفظ');
    } finally {
      setSaving(false);
    }
  }

  const chosen = cars.find((c) => c.id === carId);

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <ImageIcon className="h-5 w-5 text-primary" />
        <h2 className="font-bold text-slate-900">صورة الواجهة الرئيسية</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <div>
          <select
            className="w-full rounded-xl border px-3 py-2.5 text-sm"
            value={carId ?? ''}
            disabled={saving}
            onChange={(e) => void choose(e.target.value || null)}
          >
            <option value="">تلقائي — أغلى سيارة عليها سعر</option>
            {cars.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {c.cashPrice > 0 ? ` — ${c.cashPrice.toLocaleString('en-US')} ${c.currency}` : ' — بدون سعر'}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-slate-500">
            تظهر صورة الغلاف للسيارة المختارة أول الموقع مع اسمها وسعرها. إذا بيعت السيارة يرجع الاختيار تلقائياً.
          </p>
          {message && <p className="mt-2 text-xs font-semibold text-primary">{message}</p>}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
          >
            معاينة الموقع ↗
          </a>
        </div>
        <div className="aspect-[16/9] overflow-hidden rounded-xl border bg-slate-100">
          {chosen?.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={chosen.cover} alt={chosen.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              اختيار تلقائي
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
