import { Cairo } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { PromoBanner } from '@/components/promo-banner';
import { SiteBackdrop } from '@/components/site-backdrop';
import { AppProviders } from '@/components/app-providers';
import type { Locale } from '@/i18n/config';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'Qazan Motors — سيارات',
  description: 'معرض سيارات متكامل — كاش وتقسيط وتجربة فاخرة',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const [messagesAr, messagesEn] = await Promise.all([
    import('../../messages/ar.json').then((m) => m.default),
    import('../../messages/en.json').then((m) => m.default),
  ]);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className={`${cairo.className} flex min-h-screen flex-col font-sans`}>
        <AppProviders
          initialLocale={locale}
          messagesByLocale={{ ar: messagesAr, en: messagesEn }}
        >
          <SiteBackdrop />
          <div className="relative z-[1] flex min-h-screen flex-col">
            <div className="no-print">
              <PromoBanner />
            </div>
            <Header />
            <main className="site-glass-screen flex-1">{children}</main>
            <Footer />
            <WhatsAppButton />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
