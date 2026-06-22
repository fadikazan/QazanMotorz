const offers = [
  { title: 'خصم 5% على الكاش', desc: 'عرض محدود على سيارات مختارة', until: '2026-07-31' },
  { title: 'دفعة أولى من 15%', desc: 'بالتعاون مع البنك العربي', until: '2026-08-15' },
];

export default function OffersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">العروض</h1>
      <div className="grid gap-4">
        {offers.map((o) => (
          <div key={o.title} className="rounded-xl border-l-4 border-accent bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-primary">{o.title}</h2>
            <p className="mt-1 text-slate-600">{o.desc}</p>
            <p className="mt-2 text-xs text-slate-400">صالح حتى {o.until}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
