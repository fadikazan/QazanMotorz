'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { MapPin, Phone, Search, Zap, ExternalLink, Clock } from 'lucide-react';
import type { ChargingStation, ChargingCity } from '@/lib/charging-stations';

type Props = {
  stations: ChargingStation[];
  cities: ChargingCity[];
  chargeKinds: { id: number; code: string; nameAr: string }[];
  plugTypes: { id: number; name: string; nameAr: string; icon: string | null }[];
};

export function ChargingStationsClient({ stations, cities, chargeKinds, plugTypes }: Props) {
  const locale = useLocale();
  const isEn = locale === 'en';
  const [q, setQ] = useState('');
  const [cityId, setCityId] = useState<number | ''>('');
  const [kind, setKind] = useState<string>('');
  const [openOnly, setOpenOnly] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return stations.filter((s) => {
      if (cityId !== '' && s.cityId !== cityId) return false;
      if (openOnly && !s.isOpenNow) return false;
      if (kind && !s.types.includes(kind)) return false;
      if (!query) return true;
      const hay = `${s.name} ${s.nameAr} ${s.address} ${s.city} ${s.cityAr} ${s.phone}`.toLowerCase();
      return hay.includes(query);
    });
  }, [stations, q, cityId, kind, openOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          <Zap className="h-3.5 w-3.5" />
          {isEn ? 'EV charging network' : 'شبكة شحن كهربائي'}
        </p>
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">
          {isEn ? 'Charging stations' : 'نقاط الشحن'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-foreground/65">
          {isEn
            ? `${stations.length} real charging points across Jordan — names, cities, addresses, phones and map links.`
            : `${stations.length} نقطة شحن فعلية في الأردن — الأسماء، المدن، العناوين، الهواتف وروابط الخرائط.`}
        </p>
      </div>

      <div className="mb-6 grid gap-3 rounded-2xl border border-accent/20 bg-surface-soft p-4 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
        <label className="relative block">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isEn ? 'Search station, city, address…' : 'ابحث عن محطة، مدينة، عنوان…'}
            className="w-full rounded-xl border border-accent/30 bg-surface py-2.5 pe-3 ps-10 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>
        <select
          value={cityId}
          onChange={(e) => setCityId(e.target.value ? Number(e.target.value) : '')}
          className="rounded-xl border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        >
          <option value="">{isEn ? 'All cities' : 'كل المدن'}</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {isEn ? c.name : c.nameAr} ({c.count})
            </option>
          ))}
        </select>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="rounded-xl border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        >
          <option value="">{isEn ? 'All charger types' : 'كل أنواع الشحن'}</option>
          {chargeKinds.map((k) => (
            <option key={k.id} value={k.code}>
              {isEn ? k.code : k.nameAr}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOpenOnly((v) => !v)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            openOnly
              ? 'border-accent bg-accent/15 text-accent'
              : 'border-accent/30 text-foreground/70 hover:border-accent'
          }`}
        >
          {isEn ? 'Open now' : 'مفتوح الآن'}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-foreground/60">
          {isEn ? `${filtered.length} stations` : `${filtered.length} نقطة شحن`}
        </p>
        <div className="flex flex-wrap gap-2">
          {plugTypes.slice(0, 6).map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-surface px-2.5 py-1 text-[11px] text-foreground/70"
            >
              {p.icon && (
                <Image src={p.icon} alt="" width={16} height={16} className="h-4 w-4 object-contain" />
              )}
              {isEn ? p.name : p.nameAr}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => (
          <article
            key={s.id}
            className="lux-card flex flex-col overflow-hidden rounded-2xl"
          >
            <div className="relative h-36 bg-muted">
              {s.image || s.logo ? (
                <Image
                  src={s.image || s.logo!}
                  alt={isEn ? s.name : s.nameAr}
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-accent">
                  <Zap className="h-10 w-10" />
                </div>
              )}
              <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
                {s.isOpenNow && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-surface/85 px-2 py-0.5 text-[10px] font-bold text-success backdrop-blur">
                    <Clock className="h-3 w-3" />
                    {isEn ? 'Open' : 'مفتوح'}
                  </span>
                )}
                {s.types.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-accent/40 bg-surface/85 px-2 py-0.5 text-[10px] font-bold text-accent backdrop-blur"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h2 className="text-lg font-bold text-foreground">
                {isEn ? s.name : s.nameAr}
              </h2>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-foreground/65">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  {isEn ? s.city : s.cityAr}
                  {s.address ? ` — ${s.address}` : ''}
                </span>
              </p>
              {s.phone && (
                <a
                  href={`tel:${s.phone.replace(/\s+/g, '')}`}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm text-foreground/80 hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" />
                  {s.phone}
                </a>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/charging/${s.slug}`}
                  className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent hover:bg-accent/20"
                >
                  {isEn ? 'Details' : 'التفاصيل'}
                </Link>
                {s.mapUrl && (
                  <a
                    href={s.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-foreground/20 px-3 py-1.5 text-xs font-semibold text-foreground hover:border-accent hover:text-accent"
                  >
                    {isEn ? 'Map' : 'الخريطة'}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-2xl border border-dashed border-accent/30 py-16 text-center text-foreground/55">
          {isEn ? 'No stations match your filters.' : 'لا توجد محطات مطابقة للفلاتر.'}
        </p>
      )}
    </div>
  );
}
