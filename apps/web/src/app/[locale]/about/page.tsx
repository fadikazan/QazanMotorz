import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { trustStats } from '@/lib/navigation';

export default async function AboutPage() {
  const nav = await getTranslations('nav');
  const home = await getTranslations('home');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">{nav('about')}</h1>
      <p className="mb-8 text-lg leading-relaxed text-primary/70">
        Qazan Motors معرض سيارات احترافي يخدم الأردن ومصر وسوريا والعراق. نقدم خدمات البيع بالكاش
        والتقسيط والوساطة والبيع بالجملة للتجار، مع حاسبة تمويل مرتبطة بالبنوك وشركات التمويل.
      </p>

      <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {trustStats.map((s) => (
          <div key={s.labelKey} className="rounded-xl border bg-surface-soft p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-primary">{s.value}</p>
            <p className="text-xs text-primary/55">{home(s.labelKey)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border p-6">
          <h2 className="mb-2 font-semibold">رؤيتنا</h2>
          <p className="text-sm text-primary/70">أن نكون الخيار الأول لشراء وبيع السيارات في المنطقة.</p>
        </div>
        <div className="rounded-xl border p-6">
          <h2 className="mb-2 font-semibold">رسالتنا</h2>
          <p className="text-sm text-primary/70">تجربة شفافة وسريعة مع أفضل خيارات التمويل.</p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/inventory" className="rounded-lg border-2 border-ink bg-surface-soft px-5 py-2.5 text-sm font-medium text-ink">{nav('inventory')}</Link>
        <Link href="/contact" className="rounded-lg border border-primary px-5 py-2.5 text-sm font-medium text-primary">{nav('contact')}</Link>
      </div>
    </div>
  );
}
