import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getCar } from '@/lib/api';
import { ShowroomImage } from '@/components/showroom-image';
import { Money } from '@/components/money';
import { ShortlistButtons } from '@/components/shortlist-buttons';

export const metadata = { robots: { index: false, follow: false } };
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

export default async function SharedGarage({searchParams}: {searchParams: Promise<{cars?: string | string[]}>}) {
  const en = await getLocale() === 'en';
  const { cars } = await searchParams;
  const ids = typeof cars === 'string' ? Array.from(new Set(cars.split(',').filter(id=>uuid.test(id)))).slice(0,12) : [];
  const listings = await Promise.all(ids.map(async id => {
    try {
      const car = await getCar(id);
      const photos = (car.images || []) as {url: string; isCover?: boolean}[];
      const cover = (photos.find(p=>p.isCover) ?? photos[0])?.url ?? null;
      return {id, title:String(car.title), cover, price:Number(car.cashPrice), currency:String(car.currency || 'JOD'), sold:car.status==='sold'};
    } catch { return null; }
  }));
  return <div className="mx-auto max-w-5xl px-4 py-10">
    <h1 className="text-3xl font-bold">{en?'Shared garage':'كراج مشترك'}</h1>
    <p className="my-4 text-sm text-foreground/75">{en?'Save any car to your own garage.':'احفظ أي سيارة تعجبك في كراجك.'}</p>
    {(!ids.length || listings.includes(null)) && <p className="mb-4">{en?'Some listings are unavailable or this link is invalid.':'بعض الإعلانات غير متاحة أو الرابط غير صالح.'}</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map(c => c && <article key={c.id} className="glass-shade overflow-hidden rounded-2xl">
        <Link href={`/inventory/${c.id}`} className="block">
          {c.cover && <div className="relative aspect-[3/2]"><ShowroomImage src={c.cover} sizes="(max-width:640px) 100vw, 33vw" alt={c.title} className="object-cover"/></div>}
          <h2 className="px-4 pt-4 font-bold"><bdi>{c.title}</bdi></h2>
        </Link>
        <div className="p-4">
          {c.sold ? (en?'Sold':'مباعة') : <>
            {c.price>0 ? <Money amount={c.price} baseCurrency={c.currency}/> : (en?'On request':'عند الاستفسار')}
            <ShortlistButtons id={c.id} car={{title:c.title,cover:c.cover,price:c.price}} variant="full"/>
          </>}
        </div>
      </article>)}
    </div>
    <Link className="mt-6 inline-block font-bold text-accent" href="/saved">{en?'Your garage':'كراجك'}</Link>
  </div>;
}
