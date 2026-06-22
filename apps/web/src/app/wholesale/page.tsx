import { getWholesaleCatalog } from '@/lib/api';

export default async function WholesalePage() {
  let catalog: Array<Record<string, unknown>> = [];
  try {
    catalog = await getWholesaleCatalog();
  } catch {
    catalog = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">كتالوج الجملة (B2B)</h1>
      <p className="mb-8 text-slate-600">أسعار خاصة للتجار المعتمدين — تواصل معنا للتسجيل</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((car) => (
          <div key={car.id as string} className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="font-semibold">{(car.make as { name: string }).name} {(car.model as { name: string }).name}</p>
            <p className="text-lg font-bold text-primary">{Number(car.cashPrice) * 0.92} {car.currency as string}</p>
            <p className="text-xs text-slate-500">سعر الجملة (خصم 8%)</p>
          </div>
        ))}
      </div>
      {!catalog.length && <p className="text-slate-500">لا توجد سيارات متاحة للجملة حالياً</p>}
    </div>
  );
}
