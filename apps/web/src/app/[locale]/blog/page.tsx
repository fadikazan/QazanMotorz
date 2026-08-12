const posts = [
  { title: 'نصائح لشراء سيارة مستعملة', date: '2026-06-01', excerpt: 'دليل شامل قبل اتخاذ قرار الشراء' },
  { title: 'كيف تختار التمويل المناسب؟', date: '2026-05-15', excerpt: 'مقارنة بين البنوك وشركات التمويل' },
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">المدونة</h1>
      <div className="space-y-6">
        {posts.map((p) => (
          <article key={p.title} className="rounded-xl border bg-surface-soft p-6">
            <time className="text-xs text-primary/55">{p.date}</time>
            <h2 className="mt-1 text-lg font-semibold">{p.title}</h2>
            <p className="mt-2 text-primary/70">{p.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
