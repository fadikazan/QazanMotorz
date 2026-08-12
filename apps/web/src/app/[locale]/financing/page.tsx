import { Link } from '@/i18n/navigation';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import {
  BadgePercent,
  Clock3,
  FileText,
  ShieldCheck,
  Zap,
  Calculator,
  Wallet,
  IdCard,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import FinancingCalculator from './calculator';
import { FinanceBankLogos } from '@/components/finance-bank-logos';

export default async function FinancingPage() {
  const t = await getTranslations('financing');

  const benefits = [
    { icon: BadgePercent, title: t('benefit1Title'), desc: t('benefit1Desc') },
    { icon: ShieldCheck, title: t('benefit2Title'), desc: t('benefit2Desc') },
    { icon: Clock3, title: t('benefit3Title'), desc: t('benefit3Desc') },
  ];

  const steps = [
    { n: '01', title: t('step1Title'), desc: t('step1Desc') },
    { n: '02', title: t('step2Title'), desc: t('step2Desc') },
    { n: '03', title: t('step3Title'), desc: t('step3Desc') },
    { n: '04', title: t('step4Title'), desc: t('step4Desc') },
  ];

  const requirements = [t('req1'), t('req2'), t('req3'), t('req4'), t('req5'), t('req6')];
  const docs = [
    { icon: IdCard, label: t('doc1') },
    { icon: Wallet, label: t('doc2') },
    { icon: Building2, label: t('doc3') },
    { icon: FileText, label: t('doc4') },
  ];

  const faqs = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
  ];

  return (
    <div className="pb-20">
      {/* Hero — مثل هيكل دوز */}
      <section className="relative overflow-hidden border-b border-accent/15">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(61,231,255,0.16),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              <Zap className="h-3.5 w-3.5" />
              EV Finance
            </p>
            <h1 className="font-display text-3xl font-bold text-foreground md:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 text-base text-foreground/70 md:text-lg">{t('heroSubtitle')}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href="#calculator"
                className="rounded-full border border-accent bg-accent/15 px-7 py-3 text-sm font-bold text-accent hover:bg-accent/25"
              >
                {t('continueCta')}
              </a>
              <Link
                href="/inventory"
                className="rounded-full border border-foreground/25 px-7 py-3 text-sm font-semibold text-foreground hover:border-accent hover:text-accent"
              >
                {t('browseCta')}
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {benefits.map((b) => (
              <div key={b.title} className="lux-card rounded-2xl p-6 text-center">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
                  <b.icon className="h-6 w-6" />
                </span>
                <h2 className="text-lg font-bold text-foreground">{b.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="scroll-mt-24 py-14 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
                <Calculator className="h-3.5 w-3.5" />
                {t('calcTitle')}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">{t('title')}</h2>
              <p className="mt-2 max-w-2xl text-sm text-foreground/60">{t('calcHint')}</p>
            </div>
            <Link
              href="/financing/apply"
              className="rounded-full border border-accent/50 px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent/10"
            >
              {t('applyCta')}
            </Link>
          </div>
          <Suspense fallback={<div className="rounded-2xl border border-accent/20 bg-surface-soft p-10 text-center text-foreground/50">...</div>}>
            <FinancingCalculator />
          </Suspense>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-accent/10 bg-surface-soft py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-foreground md:text-3xl">{t('howTitle')}</h2>
            <p className="mt-2 text-sm text-foreground/60">{t('howSubtitle')}</p>
            <div className="lux-gold-line mx-auto mt-5 w-28" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-accent/20 bg-surface p-6">
                <p className="font-display text-3xl font-bold text-accent/80">{s.n}</p>
                <h3 className="mt-3 text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements + docs */}
      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{t('reqTitle')}</h2>
            <p className="mt-2 text-sm text-foreground/60">{t('reqSubtitle')}</p>
            <ul className="mt-6 space-y-3">
              {requirements.map((item) => (
                <li key={item} className="flex gap-3 rounded-xl border border-accent/15 bg-surface-soft p-3.5 text-sm text-foreground/80">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{t('docsTitle')}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {docs.map((d) => (
                <div key={d.label} className="lux-card flex items-center gap-3 rounded-2xl p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                    <d.icon className="h-5 w-5" />
                  </span>
                  <p className="font-semibold text-foreground">{d.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold text-foreground">{t('partnersTitle')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">{t('partnersText')}</p>
              <div className="mt-5">
                <FinanceBankLogos />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Info + FAQ */}
      <section className="border-t border-accent/10 bg-surface-soft py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{t('infoTitle')}</h2>
              <ul className="mt-5 space-y-3 text-sm text-foreground/70">
                <li className="rounded-xl border border-accent/15 bg-surface p-4">{t('info1')}</li>
                <li className="rounded-xl border border-accent/15 bg-surface p-4">{t('info2')}</li>
                <li className="rounded-xl border border-accent/15 bg-surface p-4">{t('info3')}</li>
              </ul>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">{t('faqTitle')}</h2>
              <div className="mt-5 space-y-3">
                {faqs.map((f) => (
                  <details key={f.q} className="group rounded-xl border border-accent/20 bg-surface p-4 open:border-accent/40">
                    <summary className="cursor-pointer list-none font-semibold text-foreground marker:content-none">
                      {f.q}
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/65">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-10 text-center text-xs leading-relaxed text-foreground/45">{t('disclaimer')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#calculator"
              className="rounded-full border border-accent bg-accent/15 px-7 py-3 text-sm font-bold text-accent hover:bg-accent/25"
            >
              {t('continueCta')}
            </a>
            <Link
              href="/financing/apply"
              className="rounded-full border border-foreground/25 px-7 py-3 text-sm font-semibold text-foreground hover:border-accent hover:text-accent"
            >
              {t('applyCta')}
            </Link>
            <Link
              href="/financing/requests"
              className="rounded-full border border-foreground/15 px-7 py-3 text-sm text-foreground/55 hover:border-accent hover:text-accent"
            >
              طلبات التمويل (داخلي)
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
