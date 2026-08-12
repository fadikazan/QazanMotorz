import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { ArrowRight, ExternalLink, MapPin, Phone, Zap, Clock } from 'lucide-react';
import { chargingStationsData, getChargingStation } from '@/lib/charging-stations';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return chargingStationsData.stations.map((s) => ({ slug: s.slug }));
}

export default async function ChargingStationDetailPage({ params }: Props) {
  const { slug } = await params;
  const station = getChargingStation(slug);
  if (!station) notFound();

  const locale = await getLocale();
  const isEn = locale === 'en';
  const related = chargingStationsData.stations
    .filter((s) => s.cityId === station.cityId && s.id !== station.id)
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/charging"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-foreground/70 hover:text-accent"
      >
        <ArrowRight className="h-4 w-4" />
        {isEn ? 'All charging stations' : 'كل نقاط الشحن'}
      </Link>

      <article className="overflow-hidden rounded-3xl border border-accent/20 bg-surface-soft">
        <div className="relative h-56 bg-muted sm:h-72">
          {station.image || station.logo ? (
            <Image
              src={station.image || station.logo!}
              alt={isEn ? station.name : station.nameAr}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-accent">
              <Zap className="h-16 w-16" />
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap gap-2">
            {station.isOpenNow && (
              <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-success/10 px-3 py-1 text-xs font-bold text-success">
                <Clock className="h-3.5 w-3.5" />
                {isEn ? 'Open now' : 'مفتوح الآن'}
              </span>
            )}
            {station.types.map((t) => (
              <span
                key={t}
                className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent"
              >
                {t}
              </span>
            ))}
          </div>

          <h1 className="text-3xl font-bold text-foreground">
            {isEn ? station.name : station.nameAr}
          </h1>
          {!isEn && station.name !== station.nameAr && (
            <p className="mt-1 text-sm text-foreground/50">{station.name}</p>
          )}
          {isEn && station.nameAr !== station.name && (
            <p className="mt-1 text-sm text-foreground/50">{station.nameAr}</p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-accent/15 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-accent">
                {isEn ? 'Location' : 'الموقع'}
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm text-foreground/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  <strong>{isEn ? station.city : station.cityAr}</strong>
                  <br />
                  {station.address}
                </span>
              </p>
              {station.latitude != null && station.longitude != null && (
                <p className="mt-2 text-xs text-foreground/45">
                  {station.latitude}, {station.longitude}
                </p>
              )}
            </div>
            <div className="rounded-2xl border border-accent/15 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-accent">
                {isEn ? 'Contact' : 'التواصل'}
              </p>
              {station.phone ? (
                <a
                  href={`tel:${station.phone.replace(/\s+/g, '')}`}
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" />
                  {station.phone}
                </a>
              ) : (
                <p className="mt-2 text-sm text-foreground/50">—</p>
              )}
              {(station.is24Hours || station.openTime || station.closeTime) && (
                <p className="mt-3 text-sm text-foreground/70">
                  <Clock className="me-1 inline h-4 w-4 text-accent" />
                  {station.is24Hours
                    ? isEn
                      ? 'Open 24 hours'
                      : 'مفتوح 24 ساعة'
                    : `${station.openTime ?? '—'} – ${station.closeTime ?? '—'}`}
                </p>
              )}
            </div>
          </div>

          {station.types.length > 0 && (
            <div className="mt-4 rounded-2xl border border-accent/15 bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-accent">
                {isEn ? 'Charger types' : 'أنواع الشحن'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {station.types.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {station.mapUrl && (
              <a
                href={station.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent/15 px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent/25"
              >
                {isEn ? 'Open in Google Maps' : 'فتح في خرائط جوجل'}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {station.phone && (
              <a
                href={`tel:${station.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 rounded-full border border-foreground/25 px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent hover:text-accent"
              >
                <Phone className="h-4 w-4" />
                {isEn ? 'Call station' : 'اتصل بالمحطة'}
              </a>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-accent/15 bg-surface p-4 text-xs leading-relaxed text-foreground/45">
            {isEn
              ? `Station ID ${station.id} · Data mirrored from Dooz charging network for EV guidance.`
              : `رقم المحطة ${station.id} · بيانات نقاط الشحن من شبكة دوز لتوجيه مستخدمي السيارات الكهربائية.`}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            {isEn ? `More in ${station.city}` : `المزيد في ${station.cityAr}`}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <Link
                key={s.id}
                href={`/charging/${s.slug}`}
                className="rounded-xl border border-accent/20 bg-surface-soft p-4 transition hover:border-accent/50"
              >
                <p className="font-semibold text-foreground">{isEn ? s.name : s.nameAr}</p>
                <p className="mt-1 truncate text-xs text-foreground/55">{s.address}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
