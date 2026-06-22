export default function ServicesPage() {
  const services = [
    { title: 'بيع السيارات', desc: 'كاش وتقسيط مع أفضل الأسعار' },
    { title: 'التمويل', desc: 'حاسبة مرتبطة بالبنوك وشركات التمويل' },
    { title: 'الوساطة', desc: 'اعرض سيارتك للبيع عبر معرضنا' },
    { title: 'البيع بالجملة', desc: 'أسعار خاصة للتجار والمعارض' },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">خدماتنا</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        {services.map((s) => (
          <div key={s.title} className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-primary">{s.title}</h2>
            <p className="mt-2 text-slate-600">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
