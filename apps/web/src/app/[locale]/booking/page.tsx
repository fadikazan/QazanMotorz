'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CalendarCheck, CheckCircle2, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { createAppointment, createCustomer, createLead, getCar } from '@/lib/api';
import { localizePlaceCopy } from '@/lib/localize-car-copy';
import { SITE } from '@/lib/navigation';
import { showroomContact, type ShowroomContact } from '@/lib/showroom';

type ViewingPlace = { branchId?: string; name: string; address?: string | null; mapUrl: string };

/** آخر موعد 20:00 لأن المعرض يغلق 21:00 (قيمة داخلية 24 ساعة) */
const VIEWING_SLOTS = Array.from({ length: 12 }, (_, i) => {
  const h = 9 + i;
  return `${String(h).padStart(2, '0')}:00`;
});

function todayIsoLocal() {
  const d = new Date();
  return toIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function toIso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseIso(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y: y ?? 0, m: m ?? 1, d: d ?? 1 };
}

/** الجمعة = 5 */
function isFridayDate(y: number, m: number, d: number) {
  return new Date(y, m - 1, d).getDay() === 5;
}

function isFriday(isoDate: string) {
  if (!isoDate) return false;
  const { y, m, d } = parseIso(isoDate);
  return isFridayDate(y, m, d);
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function nextOpenDate(fromIso?: string) {
  const base = fromIso ? parseIso(fromIso) : parseIso(todayIsoLocal());
  const d = new Date(base.y, base.m - 1, base.d);
  for (let i = 0; i < 21; i++) {
    if (d.getDay() !== 5) {
      return toIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
    }
    d.setDate(d.getDate() + 1);
  }
  return todayIsoLocal();
}

/** عرض 12 ساعة: 01:00 مساءً وليس 13:00 */
function formatSlotLabel(slot: string, isEn: boolean) {
  const hh = Number(slot.split(':')[0] ?? 0);
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const padded = String(h12).padStart(2, '0');
  if (isEn) {
    const suffix = hh >= 12 ? 'PM' : 'AM';
    return `${padded}:00 ${suffix}`;
  }
  if (hh === 12) return `${padded}:00 ظهراً`;
  if (hh < 12) return `${padded}:00 صباحاً`;
  return `${padded}:00 مساءً`;
}

function ViewingMonthCalendar({
  value,
  onChange,
  isEn,
}: {
  value: string;
  onChange: (iso: string) => void;
  isEn: boolean;
}) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const selected = parseIso(value || nextOpenDate());
  const [cursor, setCursor] = useState({ y: selected.y, m: selected.m });

  useEffect(() => {
    const p = parseIso(value);
    if (p.y && p.m) setCursor({ y: p.y, m: p.m });
  }, [value]);

  const weekdays = isEn
    ? ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    : ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];

  const monthLabel = useMemo(() => {
    const d = new Date(cursor.y, cursor.m - 1, 1);
    return d.toLocaleDateString(isEn ? 'en-GB' : 'ar-JO', {
      month: 'long',
      year: 'numeric',
    });
  }, [cursor, isEn]);

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m - 1, 1);
    // ابدأ الأسبوع من السبت
    const jsDay = first.getDay(); // 0=أحد … 5=جمعة 6=سبت
    const offset = (jsDay + 1) % 7;
    const daysInMonth = new Date(cursor.y, cursor.m, 0).getDate();
    const items: Array<{
      day: number | null;
      iso: string | null;
      available: boolean;
      friday: boolean;
      past: boolean;
      selected: boolean;
    }> = [];

    for (let i = 0; i < offset; i++) {
      items.push({
        day: null,
        iso: null,
        available: false,
        friday: false,
        past: false,
        selected: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIso(cursor.y, cursor.m, day);
      const date = startOfDay(new Date(cursor.y, cursor.m - 1, day));
      const friday = isFridayDate(cursor.y, cursor.m, day);
      const past = date.getTime() < today.getTime();
      const available = !friday && !past;
      items.push({
        day,
        iso,
        available,
        friday,
        past,
        selected: iso === value,
      });
    }

    while (items.length % 7 !== 0) {
      items.push({
        day: null,
        iso: null,
        available: false,
        friday: false,
        past: false,
        selected: false,
      });
    }

    return items;
  }, [cursor, today, value]);

  function shiftMonth(delta: number) {
    const d = new Date(cursor.y, cursor.m - 1 + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() + 1 });
  }

  const canGoPrev =
    cursor.y > today.getFullYear() ||
    (cursor.y === today.getFullYear() && cursor.m > today.getMonth() + 1);

  const PrevIcon = isEn ? ChevronLeft : ChevronRight;
  const NextIcon = isEn ? ChevronRight : ChevronLeft;

  return (
    <div className="rounded-xl border border-accent/20 bg-black/30 p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={!canGoPrev}
          className="rounded-lg border border-accent/20 p-1.5 text-accent transition hover:bg-accent/10 disabled:opacity-30"
          aria-label={isEn ? 'Previous month' : 'الشهر السابق'}
        >
          <PrevIcon className="h-4 w-4" />
        </button>
        <p className="text-sm font-bold text-foreground">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          className="rounded-lg border border-accent/20 p-1.5 text-accent transition hover:bg-accent/10"
          aria-label={isEn ? 'Next month' : 'الشهر التالي'}
        >
          <NextIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-foreground/45">
        {weekdays.map((w) => (
          <span key={w} className={w === 'Fri' || w === 'ج' ? 'text-red-300/70' : ''}>
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <span key={`e-${idx}`} className="aspect-square" />;
          }

          if (cell.friday || cell.past) {
            return (
              <span
                key={cell.iso}
                title={
                  cell.friday
                    ? isEn
                      ? 'Closed Friday'
                      : 'الجمعة مغلق'
                    : isEn
                      ? 'Past date'
                      : 'يوم سابق'
                }
                className="flex aspect-square items-center justify-center rounded-lg text-xs text-foreground/25 line-through"
              >
                {cell.day}
              </span>
            );
          }

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onChange(cell.iso!)}
              title={isEn ? 'Available for viewing' : 'متاح للمعاينة'}
              className={`flex aspect-square items-center justify-center rounded-lg text-xs font-bold transition ${
                cell.selected
                  ? 'bg-accent text-black shadow-[0_0_16px_-4px_rgba(61,231,255,0.7)]'
                  : 'border border-accent/35 bg-accent/10 text-accent hover:bg-accent/25'
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[10px] text-foreground/55">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-accent/40 bg-accent/20" />
          {isEn ? 'Available' : 'متاح للمعاينة'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-foreground/15" />
          {isEn ? 'Unavailable' : 'غير متاح'}
        </span>
      </div>
    </div>
  );
}

function BookingForm() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const params = useSearchParams();
  const carIdParam = params.get('carId') ?? '';
  const [carId, setCarId] = useState(carIdParam);
  const [carTitle, setCarTitle] = useState('');
  const [place, setPlace] = useState<ViewingPlace | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    date: nextOpenDate(),
    time: '09:00',
  });
  const [showroom, setShowroom] = useState<ShowroomContact | null>(null);
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCarId(carIdParam);
    try {
      const storedId = sessionStorage.getItem('qazan_interest_car_id') ?? '';
      const storedTitle = sessionStorage.getItem('qazan_interest_car_title') ?? '';
      if (!carIdParam && storedId) setCarId(storedId);
      if (storedTitle && (!carIdParam || carIdParam === storedId)) setCarTitle(storedTitle);
    } catch {
      /* ignore */
    }
  }, [carIdParam]);

  useEffect(() => {
    const fallback: ViewingPlace = {
      name: isEn ? 'Qazan Motors' : 'قازان موتورز',
      address: isEn ? SITE.addressEn : SITE.address,
      mapUrl: SITE.mapsUrl,
    };
    if (!carId) {
      setPlace(fallback);
      return;
    }
    let cancelled = false;
    getCar(carId)
      .then((car) => {
        if (cancelled) return;
        if (typeof car.title === 'string' && car.title) setCarTitle(car.title);
        setShowroom(showroomContact(car));
        const b = car.branch as
          | { id?: string; name?: string; address?: string | null; mapUrl?: string | null }
          | null
          | undefined;
        if (!b?.id || !b.name) {
          setPlace(fallback);
          return;
        }
        const name = localizePlaceCopy(b.name, isEn) || b.name;
        const address = localizePlaceCopy(b.address ?? null, isEn) || null;
        setPlace({
          branchId: b.id,
          name,
          address,
          mapUrl:
            b.mapUrl ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([b.name, b.address].filter(Boolean).join(' '))}`,
        });
      })
      .catch(() => {
        if (!cancelled) setPlace(fallback);
      });
    return () => {
      cancelled = true;
    };
  }, [carId, isEn]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!carId) {
      setError(
        isEn
          ? 'Choose a car from inventory first, then tap “Book a viewing”.'
          : 'اختر سيارة أولاً من المخزون ثم اضغط «احجز معاينة».',
      );
      return;
    }
    if (!form.date || isFriday(form.date)) {
      setError(
        isEn
          ? 'Choose an available viewing day (not Friday).'
          : 'اختر يوماً متاحاً للمعاينة (غير الجمعة).',
      );
      return;
    }
    if (!VIEWING_SLOTS.includes(form.time)) {
      setError(
        isEn
          ? 'Choose a viewing time between 09:00 AM and 08:00 PM.'
          : 'اختر وقت معاينة بين 09:00 صباحاً و 08:00 مساءً.',
      );
      return;
    }

    setBusy(true);
    try {
      const customer = await createCustomer({
        fullName: form.fullName,
        phone: form.phone,
        source: 'website',
        notes: carTitle
          ? `حجز معاينة — ${carTitle}`
          : 'حجز معاينة من الموقع',
      });
      const whenLabel = `${form.date} ${form.time}${place ? ` — ${place.name}` : ''}`;
      const appointment = await createAppointment({
        carId,
        customerId: customer.id,
        branchId: place?.branchId,
        scheduledAt: new Date(`${form.date}T${form.time}:00`).toISOString(),
        notes: carTitle
          ? `معاينة من الموقع — ${carTitle} — ${whenLabel}`
          : `معاينة من الموقع — ${whenLabel}`,
      });
      try {
        await createLead({
          requestType: 'booking',
          customerId: customer.id,
          carId,
          source: 'website',
          interestLevel: 'hot',
          interestNote: carTitle
            ? `طلب معاينة: ${carTitle} — ${whenLabel}`
            : `طلب معاينة — ${whenLabel}`,
          nextFollowupAt: new Date(`${form.date}T${form.time}:00`).toISOString(),
        });
      } catch {
        /* الموعد يكفي حتى لو فشل إنشاء الـ lead */
      }
      setReference((appointment?.id || customer.id).slice(0, 8).toUpperCase());
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        isEn
          ? msg || 'Could not submit the booking. Try again or contact us on WhatsApp.'
          : msg || 'تعذّر إرسال الحجز. حاول مرة أخرى أو تواصل عبر واتساب.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    const rows: Array<[string, string]> = [
      [isEn ? 'Car' : 'السيارة', carTitle || '—'],
      [
        isEn ? 'Date' : 'التاريخ',
        new Date(`${form.date}T12:00:00`).toLocaleDateString(isEn ? 'en-GB' : 'ar-JO', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ],
      [isEn ? 'Time' : 'الوقت', formatSlotLabel(form.time, isEn)],
      [isEn ? 'Booking no.' : 'رقم الحجز', reference],
    ];
    return (
      <div className="glass-shade mx-auto max-w-md rounded-3xl border border-accent/25 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {isEn ? 'Appointment booked' : 'تم حجز الموعد'}
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          {isEn ? 'We’ll contact you soon to confirm the viewing.' : 'سنتواصل معك قريباً لتأكيد المعاينة.'}
        </p>
        <dl className="mt-5 space-y-2 text-start text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 border-b border-accent/10 pb-2">
              <dt className="text-foreground/55">{label}</dt>
              <dd className="font-bold text-foreground" dir="auto">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {place && (
          <a
            href={place.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-start gap-2 rounded-xl border border-accent/25 bg-accent/5 px-3 py-2.5 text-start text-sm transition hover:border-accent/50"
          >
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block text-[11px] text-foreground/55">
                {isEn ? 'Viewing location · open map' : 'مكان المعاينة · افتح الخريطة'}
              </span>
              <span className="block font-semibold text-foreground">{place.name}</span>
              {place.address && <span className="block text-xs text-foreground/65">{place.address}</span>}
            </span>
          </a>
        )}
        <Link
          href="/inventory"
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-accent bg-accent px-5 py-2.5 text-sm font-bold text-black"
        >
          {isEn ? 'Back to inventory' : 'العودة للمخزون'}
        </Link>
      </div>
    );
  }

  if (showroom) {
    return (
      <div className="glass-shade mx-auto max-w-md rounded-3xl border border-accent/25 p-8 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {isEn ? 'Arrange the viewing with the showroom' : 'نسّق المعاينة مع المعرض'}
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          {isEn
            ? `${carTitle || 'This car'} is at ${localizePlaceCopy(showroom.name, true)}, which handles its viewings directly.`
            : `${carTitle || 'هذه السيارة'} موجودة لدى ${showroom.name}، والمعرض ينسّق معاينتها مباشرة.`}
        </p>
        <Link
          href={`/inventory/${carId}`}
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-accent bg-accent px-5 py-2.5 text-sm font-bold text-black"
        >
          {isEn ? 'Contact the showroom' : 'تواصل مع المعرض'}
        </Link>
      </div>
    );
  }

  const fieldClass =
    'w-full rounded-xl border border-accent/20 bg-black/30 px-3 py-2.5 text-foreground outline-none placeholder:text-foreground/40 focus:border-accent';

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-shade mx-auto max-w-md space-y-4 rounded-3xl border border-accent/25 p-6 sm:p-8"
    >
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent">
          <CalendarCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          {isEn ? 'Book a viewing' : 'احجز موعد معاينة'}
        </h1>
        <p className="mt-2 text-sm text-foreground/65">
          {carTitle
            ? isEn
              ? `Viewing for: ${carTitle}`
              : `المعاينة لسيارة: ${carTitle}`
            : carId
              ? isEn
                ? 'Complete your details and we’ll confirm the appointment.'
                : 'أكمل بياناتك وسنؤكد الموعد معك.'
              : isEn
                ? 'Open a car page, then tap “Book a viewing”.'
                : 'افتح صفحة سيارة ثم اضغط «احجز معاينة».'}
        </p>
        <p className="mt-3 rounded-xl border border-accent/20 bg-accent/5 px-3 py-2 text-xs leading-relaxed text-foreground/75">
          {isEn
            ? 'Every day except Friday · 09:00 AM – 08:00 PM (last booking)'
            : 'كل الأيام ما عدا الجمعة · من 09:00 صباحاً، وآخر موعد 08:00 مساءً'}
        </p>
      </div>

      {place && (
        <a
          href={place.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent/5 px-3 py-2.5 text-sm transition hover:border-accent/50"
        >
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span className="min-w-0">
            <span className="block text-[11px] text-foreground/55">
              {isEn ? 'Viewing location' : 'مكان المعاينة'}
            </span>
            <span className="block font-semibold text-foreground">{place.name}</span>
            {place.address && <span className="block text-xs text-foreground/65">{place.address}</span>}
          </span>
        </a>
      )}

      {!carId && (
        <Link
          href="/inventory"
          className="block rounded-xl border border-dashed border-accent/40 px-4 py-3 text-center text-sm font-semibold text-accent"
        >
          {isEn ? 'Choose a car from inventory' : 'اختر سيارة من المخزون'}
        </Link>
      )}

      <input
        required
        placeholder={isEn ? 'Full name' : 'الاسم الكامل'}
        value={form.fullName}
        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
        className={fieldClass}
      />
      <input
        required
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={isEn ? 'Phone (07XXXXXXXX)' : 'رقم الهاتف (07XXXXXXXX)'}
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        className={fieldClass}
        dir="ltr"
      />

      <ViewingMonthCalendar
        value={form.date}
        isEn={isEn}
        onChange={(iso) => {
          setError('');
          setForm((f) => ({ ...f, date: iso }));
        }}
      />

      <select
        required
        value={form.time}
        onChange={(e) => setForm({ ...form, time: e.target.value })}
        className={fieldClass}
        aria-label={isEn ? 'Time' : 'الوقت'}
      >
        {VIEWING_SLOTS.map((slot) => (
          <option key={slot} value={slot}>
            {formatSlotLabel(slot, isEn)}
          </option>
        ))}
      </select>

      {error && (
        <p className="rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !carId}
        className="w-full rounded-xl border border-accent bg-accent py-3.5 text-sm font-bold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy
          ? isEn
            ? 'Sending…'
            : 'جاري الإرسال…'
          : isEn
            ? 'Confirm viewing'
            : 'تأكيد حجز المعاينة'}
      </button>
    </form>
  );
}

export default function BookingPage() {
  return (
    <div className="bg-transparent px-4 py-12 md:py-16">
      <Suspense fallback={<p className="text-center text-foreground/60">…</p>}>
        <BookingForm />
      </Suspense>
    </div>
  );
}
