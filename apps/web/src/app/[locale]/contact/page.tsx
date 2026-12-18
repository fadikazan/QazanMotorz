'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createCustomer, createLead, getBranches, type PublicBranch } from '@/lib/api';
import { SITE } from '@/lib/navigation';
import { Phone, Mail, MapPin, Clock, Instagram, ExternalLink, Store } from 'lucide-react';
import { localizePlaceCopy, localizeWorkingHours, localizeCarCopy } from '@/lib/localize-car-copy';
import { InstagramHandle } from '@/components/instagram-handle';

export default function ContactPage() {
  const t = useTranslations('contact');
  const site = useTranslations('site');
  const footer = useTranslations('footer');
  const locale = useLocale();
  const isEn = locale === 'en';
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', message: '' });
  const [branches, setBranches] = useState<PublicBranch[]>([]);

  useEffect(() => {
    getBranches()
      .then(setBranches)
      .catch(() => setBranches([]));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(false);
    try {
      const notes = `رسالة من صفحة اتصل بنا:\n${form.message.trim()}`;
      const customer = await createCustomer({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        source: 'website',
        notes,
      });
      await createLead({
        customerId: customer.id,
        source: 'website',
        requestType: 'contact',
        interestNote: notes,
      });
      setSent(true);
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-xl font-semibold text-green-600">{t('sent')}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">{t('title')}</h1>
      <p className="mb-10 text-primary/70">{t('subtitle')}</p>

      <div className="grid gap-10 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-surface-soft p-6 shadow-sm">
          <input
            required
            placeholder={t('name')}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full rounded-lg border px-3 py-2.5"
          />
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder={`${t('phone')} (07XXXXXXXX)`}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-lg border px-3 py-2.5"
          />
          <input
            placeholder={t('email')}
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border px-3 py-2.5"
          />
          <textarea
            required
            placeholder={t('message')}
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-lg border px-3 py-2.5"
          />
          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {isEn
                ? 'Could not send. Please try again or contact us on WhatsApp.'
                : 'تعذّر الإرسال. حاول مجدداً أو تواصل معنا عبر واتساب.'}
            </p>
          )}
          <button
            type="submit"
            disabled={sending}
            className="w-full rounded-lg border-2 border-ink bg-surface-soft py-3 font-medium text-ink disabled:opacity-60"
          >
            {t('send')}
          </button>
        </form>

        <div className="space-y-6">
          <div className="rounded-xl border bg-surface-soft p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold">
              <Store className="h-5 w-5 text-primary" />
              {t('branches')}
            </h2>

            {branches.length > 0 ? (
              <div className="space-y-5">
                {branches.map((b) => (
                  <div key={b.id} className="rounded-lg border border-accent/25 bg-[#0b1620]/90 p-4">
                    <div className="mb-2 flex items-center gap-3">
                      {b.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={b.logoUrl}
                          alt={b.name}
                          className="h-12 w-28 rounded-md border border-primary/10 bg-white object-contain"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Store className="h-5 w-5" />
                        </div>
                      )}
                      <h3 className="font-bold text-foreground">{localizePlaceCopy(b.name, isEn)}</h3>
                    </div>
                    {(b.city || b.locationLabel) && (
                      <p className="mt-1 text-sm text-foreground/80">
                        {[b.city, b.locationLabel]
                          .filter(Boolean)
                          .map((x) => localizePlaceCopy(x as string, isEn))
                          .join(' · ')}
                      </p>
                    )}
                    <div className="mt-3 space-y-2 text-sm text-foreground/85">
                      {b.address && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          {localizePlaceCopy(b.address, isEn)}
                        </p>
                      )}
                      {b.phone && (
                        <p className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-accent" />
                          <a href={`tel:${b.phone}`} className="hover:text-accent">
                            {b.phone}
                          </a>
                        </p>
                      )}
                      {b.workingHours && (
                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          {localizeWorkingHours(b.workingHours, isEn)}
                        </p>
                      )}
                      {b.description && (
                        <p className="text-foreground/70">{localizeCarCopy(b.description, isEn)}</p>
                      )}
                      {b.mapUrl && (
                        <a
                          href={b.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {isEn ? 'View on map' : 'الموقع على الخريطة'}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3 text-sm text-primary/70">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" /> {site('address')}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-accent" /> {SITE.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" /> {site('hours')}
                </p>
              </div>
            )}

            <a
              href={SITE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-semibold text-accent hover:bg-accent/20"
            >
              <MapPin className="h-4 w-4" />
              {isEn ? 'Qazan Motors on Google Maps' : 'قازان موتورز على خرائط Google'}
            </a>

            <div className="mt-5 space-y-2 border-t border-primary/10 pt-4 text-sm text-primary/70">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" /> {SITE.email}
              </p>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-accent"
              >
                <Instagram className="h-4 w-4 text-primary" />
                <InstagramHandle badgeClassName="h-3.5 w-3.5" />
                <span className="text-xs text-primary/50">({footer('instagram')})</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
