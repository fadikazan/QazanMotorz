const faqCategories = [
  {
    category: 'التمويل',
    items: [
      { q: 'هل يتوفر التقسيط؟', a: 'نعم، نوفر تقسيطاً عبر البنوك وشركات التمويل الشريكة.' },
      { q: 'ما الدفعة الأولى؟', a: 'تبدأ من 20% حسب جهة التمويل والسيارة.' },
    ],
  },
  {
    category: 'الشراء',
    items: [
      { q: 'كيف أحجز معاينة؟', a: 'من صفحة السيارة اضغط "احجز معاينة" أو زُر صفحة الحجز.' },
      { q: 'هل تقبلون الكاش؟', a: 'نعم، جميع السيارات متاحة للبيع نقداً.' },
    ],
  },
  {
    category: 'الوساطة والجملة',
    items: [
      { q: 'هل تقبلون الوساطة؟', a: 'نعم، يمكنك عرض سيارتك للبيع عبر معرضنا.' },
      { q: 'هل يوجد بيع بالجملة؟', a: 'نعم، لدينا أسعار خاصة للتجار المعتمدين.' },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">الأسئلة الشائعة</h1>
      <p className="mb-8 text-primary/70">إجابات على أكثر الأسئلة شيوعاً</p>
      {faqCategories.map((cat) => (
        <div key={cat.category} className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-primary">{cat.category}</h2>
          <div className="space-y-3">
            {cat.items.map((f) => (
              <details key={f.q} className="rounded-xl border bg-surface-soft p-4 shadow-sm">
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-2 text-sm text-primary/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
