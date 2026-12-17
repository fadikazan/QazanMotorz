'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getWholesaleCatalog } from '@/lib/api';
import { SITE } from '@/lib/navigation';

export default function WholesalePortalPage() {
  const isEn = useLocale() === 'en';
  const [catalog, setCatalog] = useState<Array<Record<string, unknown>>>([]);
  const [cart, setCart] = useState<Array<{ carId: string; title: string; price: number }>>([]);

  useEffect(() => {
    getWholesaleCatalog().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  function addToCart(car: Record<string, unknown>) {
    const price = Number((car as { wholesalePrice?: number }).wholesalePrice ?? car.cashPrice) || 0;
    setCart((c) => [
      ...c,
      {
        carId: car.id as string,
        title: `${(car.make as { name: string }).name} ${(car.model as { name: string }).name}`,
        price,
      },
    ]);
  }

  const total = cart.reduce((s, i) => s + i.price, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{isEn ? 'Dealer portal (B2B)' : 'بوابة التجار (B2B)'}</h1>
        <Link href="/wholesale" className="text-sm text-primary hover:underline">
          {isEn ? 'Wholesale catalog' : 'كتالوج الجملة'}
        </Link>
      </div>
      <p className="mb-8 text-primary/70">
        {isEn
          ? 'Approved dealers only — add cars and send your order on WhatsApp for approval.'
          : 'للتجار المعتمدين — أضف السيارات وأرسل طلبك عبر واتساب للموافقة.'}
      </p>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
          {catalog.map((car) => (
            <div key={car.id as string} className="rounded-xl border bg-surface-soft p-4 shadow-sm">
              <p className="font-semibold">{(car.make as { name: string }).name} {(car.model as { name: string }).name}</p>
              <p className="text-lg font-bold text-primary">
                {Number((car as { wholesalePrice?: number }).wholesalePrice ?? Number(car.cashPrice) * 0.92).toLocaleString('en-US')} {car.currency as string}
              </p>
              <button type="button" onClick={() => addToCart(car)} className="mt-3 w-full rounded-lg border border-primary py-2 text-sm text-primary">
                {isEn ? 'Add to order' : 'أضف للطلب'}
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-xl border bg-surface-soft p-4 shadow-sm">
          <h2 className="mb-4 font-semibold">
            {isEn ? 'Your order' : 'طلبك'} ({cart.length})
          </h2>
          {cart.map((item, i) => (
            <div key={i} className="mb-2 flex justify-between text-sm">
              <span>{item.title}</span>
              <span>{item.price.toLocaleString('en-US')} JOD</span>
            </div>
          ))}
          {cart.length > 0 && (
            <>
              <p className="mt-4 border-t pt-4 font-bold">
                {isEn ? 'Total' : 'الإجمالي'}: {total.toLocaleString('en-US')} JOD
              </p>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                  `${isEn ? 'Dealer wholesale order' : 'طلب جملة من تاجر'}:\n${cart
                    .map((i) => `- ${i.title}: ${i.price.toLocaleString('en-US')} JOD`)
                    .join('\n')}\n${isEn ? 'Total' : 'الإجمالي'}: ${total.toLocaleString('en-US')} JOD`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block rounded-lg bg-[#25D366] py-2.5 text-center text-sm font-bold text-black"
              >
                {isEn ? 'Send order on WhatsApp' : 'أرسل الطلب عبر واتساب'}
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
