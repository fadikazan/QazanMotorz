import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { Car, Calculator, Handshake, Percent, Zap } from 'lucide-react';

const services = [
  { icon: Car, title: 'بيع السيارات', desc: 'كاش وتقسيط مع أفضل الأسعار', href: '/inventory', cta: 'تصفّح السيارات' },
  { icon: Calculator, title: 'التمويل', desc: 'حاسبة مرتبطة بالبنوك وشركات التمويل', href: '/financing', cta: 'احسب قسطك' },
  { icon: Zap, title: 'نقاط الشحن', desc: 'خريطة محطات الشحن الفعلية في الأردن', href: '/charging', cta: 'اعرض المحطات' },
  { icon: Handshake, title: 'الوساطة', desc: 'اعرض سيارتك للبيع عبر معرضنا', href: '/sell', cta: 'بيع سيارتك' },
  { icon: Percent, title: 'البيع بالجملة', desc: 'أسعار خاصة للتجار والمعارض', href: '/wholesale', cta: 'كتالوج الجملة' },
];

export default async function ServicesPage() {
  const nav = await getTranslations('nav');

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">{nav('services')}</h1>
      <p className="mb-10 text-primary/70">حلول متكاملة لشراء وبيع وتمويل السيارات</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.title} className="flex flex-col rounded-xl border bg-surface-soft p-6 shadow-sm">
            <s.icon className="mb-4 h-8 w-8 text-primary" />
            <h2 className="text-lg font-semibold text-primary">{s.title}</h2>
            <p className="mt-2 flex-1 text-primary/70">{s.desc}</p>
            <Link href={s.href} className="mt-4 text-sm font-medium text-primary hover:underline">{s.cta} →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
