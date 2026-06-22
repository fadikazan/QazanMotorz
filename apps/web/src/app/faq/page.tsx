const faqs = [
  { q: 'هل يتوفر التقسيط؟', a: 'نعم، نوفر تقسيطاً عبر البنوك وشركات التمويل الشريكة.' },
  { q: 'ما الدفعة الأولى؟', a: 'تبدأ من 20% حسب جهة التمويل والسيارة.' },
  { q: 'هل تقبلون الوساطة؟', a: 'نعم، يمكنك عرض سيارتك للبيع عبر معرضنا.' },
  { q: 'هل يوجد بيع بالجملة؟', a: 'نعم، لدينا أسعار خاصة للتجار المعتمدين.' },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">الأسئلة الشائعة</h1>
      <div className="space-y-4">
        {faqs.map((f) => (
          <details key={f.q} className="rounded-xl border bg-white p-4">
            <summary className="cursor-pointer font-semibold">{f.q}</summary>
            <p className="mt-2 text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
