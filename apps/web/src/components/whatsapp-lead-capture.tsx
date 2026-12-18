'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { HeartHandshake, MessageCircle, X } from 'lucide-react';
import { useLocale } from 'next-intl';
import { createCustomer, createLead } from '@/lib/api';
import {
  COUNTRY_CODES,
  buildE164,
  buildWhatsAppDigits,
  normalizeLocalPhone,
  type CountryCodeOption,
} from '@/lib/country-codes';
import { getWaLeadCopy } from '@/lib/wa-lead-copy';
import { SITE } from '@/lib/navigation';
import { isValidPhone } from '@/lib/phone';

const STORAGE_KEY = 'qazan_wa_lead_v1';
const DISMISS_KEY = 'qazan_wa_lead_dismissed_v1';
/** صفحات فيها نموذج طويل — لا تُقاطَع بنافذة تلقائية */
/** الصفحات التي فيها نموذج أو حاسبة (ومنها صفحة السيارة) لا تفتح النافذة تلقائياً */
const NO_AUTO_OPEN =
  /^(\/en)?\/(financing|booking|pay|contact|valuation|sell|find-car|wholesale|account|inventory\/[^/]+|cars\/[^/]+)(\/|$)/;

type SavedLead = {
  fullName: string;
  countryCode: string;
  dial: string;
  phone: string;
  at: number;
};

function countryByCode(code: string): CountryCodeOption {
  return COUNTRY_CODES.find((c) => c.code === code) ?? COUNTRY_CODES[0]!;
}

function readSaved(): SavedLead | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedLead) : null;
  } catch {
    return null;
  }
}

export function WhatsAppLeadCapture() {
  const locale = useLocale();
  const isEn = locale === 'en';
  const t = useMemo(() => getWaLeadCopy(locale), [locale]);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState('JO');
  const [phone, setPhone] = useState('');
  const [interestCarTitle, setInterestCarTitle] = useState('');
  const dial = countryByCode(countryCode).dial;
  const pathname = usePathname();
  const autoOpenAllowed = !NO_AUTO_OPEN.test(pathname ?? '');

  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setFullName(saved.fullName);
      setCountryCode(saved.countryCode || 'JO');
      setPhone(saved.phone);
      return;
    }
    if (!autoOpenAllowed || sessionStorage.getItem(DISMISS_KEY) === '1') return;
    const timer = window.setTimeout(() => setOpen(true), 6000);
    return () => window.clearTimeout(timer);
  }, [autoOpenAllowed]);

  useEffect(() => {
    try {
      setInterestCarTitle(sessionStorage.getItem('qazan_interest_car_title') || '');
    } catch {
      setInterestCarTitle('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function openWhatsAppChat(name: string, visitorWa: string) {
    const carLine = interestCarTitle
      ? isEn
        ? `\nI'm interested in: ${interestCarTitle}.`
        : `\nأنا مهتم بـ: ${interestCarTitle}.`
      : '';
    const msg = isEn
      ? `Hello, my name is ${name}. My WhatsApp is ${visitorWa}.${carLine}\nI'd like assistance from Qazan Motors.`
      : `مرحبا، أنا ${name}. رقم واتسابي ${visitorWa}.${carLine}\nأرغب بالتواصل مع قازان موتورز باهتمامكم.`;
    window.open(
      `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const local = normalizeLocalPhone(phone);
    if (fullName.trim().length < 2) {
      setError(t.errorName);
      return;
    }
    if (!isValidPhone(buildE164(dial, local))) {
      setError(t.errorPhone);
      return;
    }

    const e164 = buildE164(dial, local);
    const waDigits = buildWhatsAppDigits(dial, local);
    setLoading(true);
    try {
      const rawCarId =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('qazan_interest_car_id') || ''
          : '';
      const interestedCarId =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          rawCarId,
        )
          ? rawCarId
          : undefined;
      const interestedCarTitle =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('qazan_interest_car_title') || undefined
          : undefined;

      const customer = await createCustomer({
        fullName: fullName.trim(),
        phone: e164,
        source: 'whatsapp',
        notes: [
          `وكيل واتساب 24/7 · رقم واتساب الزبون: ${e164}`,
          interestedCarTitle ? `مهتم بـ: ${interestedCarTitle}` : null,
        ]
          .filter(Boolean)
          .join(' · '),
      });
      await createLead({
        requestType: 'whatsapp',
        customerId: customer.id,
        source: 'whatsapp',
        carId: interestedCarId,
        interestLevel: 'warm',
        interestNote: interestedCarTitle
          ? `مهتم بـ ${interestedCarTitle}`
          : 'تواصل عبر واتساب من الموقع',
        nextFollowupAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          fullName: fullName.trim(),
          countryCode,
          dial,
          phone: local,
          at: Date.now(),
        } satisfies SavedLead),
      );
      sessionStorage.setItem(DISMISS_KEY, '1');
      setOpen(false);
      openWhatsAppChat(fullName.trim(), e164.startsWith('+') ? e164 : `+${waDigits}`);
    } catch {
      openWhatsAppChat(fullName.trim(), e164);
      setError(t.errorSave);
    } finally {
      setLoading(false);
    }
  }

  function handleFabClick() {
    const saved = readSaved();
    if (saved?.fullName && saved.phone) {
      const d = saved.dial || countryByCode(saved.countryCode || 'JO').dial;
      openWhatsAppChat(saved.fullName, buildE164(d, saved.phone));
      return;
    }
    setOpen(true);
  }

  function dismiss() {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleFabClick}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition hover:scale-105 hover:bg-green-600 sm:bottom-6 sm:left-6"
        aria-label={t.fabLabel}
      >
        <MessageCircle className="h-7 w-7" />
        <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-attention px-1 text-[10px] font-black text-white">
          24/7
        </span>
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-end justify-center bg-[#000]/80 backdrop-blur-md p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-lead-title"
        >
          <div className="max-h-[min(92dvh,40rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-foreground/10 bg-[#07111d] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-foreground/10 bg-accent/10 px-4 py-3">
              <div>
                <p className="text-xs font-bold text-accent">{t.badge}</p>
                <h2 id="wa-lead-title" className="mt-0.5 text-lg font-bold text-foreground">
                  {t.title}
                </h2>
                <p className="mt-1 text-sm font-medium leading-relaxed text-foreground/80">
                  {t.welcome}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/55">{t.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={dismiss}
                className="rounded-lg p-1.5 text-foreground/50 hover:bg-foreground/10 hover:text-foreground"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 p-4">
              <div className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent/10 px-3 py-2.5 text-xs leading-relaxed text-foreground/80">
                <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  {interestCarTitle
                    ? t.interestWithCar(interestCarTitle)
                    : t.interestNote}
                </span>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-foreground/60">{t.name}</span>
                <input
                  required
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-xl border border-foreground/15 bg-surface-soft px-3 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                />
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(160px,0.9fr)_1.1fr]">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-foreground/60">{t.country}</span>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full rounded-xl border border-foreground/15 bg-surface-soft px-2 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} +{c.dial} {isEn ? c.nameEn : c.nameAr}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-foreground/60">{t.phone}</span>
                  <input
                    required
                    inputMode="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={dial === '962' ? '7XXXXXXXX' : t.phonePlaceholder}
                    className="w-full rounded-xl border border-foreground/15 bg-surface-soft px-3 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                </label>
              </div>

              <p className="text-[11px] leading-relaxed text-foreground/45" dir="ltr">
                {t.preview}: +{dial}
                {normalizeLocalPhone(phone) || '…'}
              </p>

              {error && (
                <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-black transition hover:opacity-90 disabled:opacity-60"
              >
                <MessageCircle className="h-4 w-4" />
                {loading ? t.sending : t.submit}
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="w-full text-center text-xs text-foreground/45 hover:text-foreground/70"
              >
                {t.later}
              </button>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
