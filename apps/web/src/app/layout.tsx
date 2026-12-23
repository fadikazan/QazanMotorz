import type { Viewport } from 'next';
import { cookies } from 'next/headers';
import { Cairo } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import { ammanLight } from '@/lib/amman-light';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { CompareBar } from '@/components/shortlist-buttons';
import { SiteBackdrop } from '@/components/site-backdrop';
import { AppProviders } from '@/components/app-providers';
import { FormValidationMessages } from '@/components/form-validation-messages';
import type { Locale } from '@/i18n/config';
import { getCatalogVisibility } from '@/lib/api';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  metadataBase: new URL('https://qazanmotors.com'),
  title: 'Qazan Motors — سيارات',
  description: 'منصّة سيارات بعروض موثوقة من المعارض والمالكين — كاش وتقسيط ومتابعة حتى الاستلام',
  applicationName: 'Qazan Motors',
  appleWebApp: { capable: true, title: 'Qazan Motors', statusBarStyle: 'black' },
  openGraph: {
    type: 'website',
    siteName: 'Qazan Motors',
    locale: 'ar_JO',
    title: 'قازان موتورز | سيارتك الجاية بسعر واضح',
    description: 'عروض سيارات موثوقة من المعارض والمالكين — كاش وتقسيط، واحجز معاينتك على موعدك.',
    images: [{ url: '/brand/og-share.jpg', width: 1200, height: 630, alt: 'Qazan Motors' }],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const [messagesAr, messagesEn, catalog] = await Promise.all([
    import('../../messages/ar.json').then((m) => m.default),
    import('../../messages/en.json').then((m) => m.default),
    getCatalogVisibility(),
  ]);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const theme = (await cookies()).get('qazan-theme')?.value;
  const auto = theme === 'auto';
  const night = auto ? ammanLight().night : theme === 'dark';

  return (
    <html lang={locale} dir={dir} data-theme={night ? 'dark' : 'light'} suppressHydrationWarning>
      <body className={`${cairo.className} flex min-h-screen flex-col font-sans`}>
        <AppProviders
          initialLocale={locale}
          messagesByLocale={{ ar: messagesAr, en: messagesEn }}
        >
          <SiteBackdrop />
          <div className="relative z-[1] flex min-h-screen flex-col">
            <Header catalog={catalog} initialNight={night} initialAuto={auto} />
            <div className="site-glass-screen flex min-h-0 flex-1 flex-col">
              <main className="flex-1">{children}</main>
              <Footer catalog={catalog} />
            </div>
            <WhatsAppButton />
            <CompareBar />
          </div>
          <FormValidationMessages />
        </AppProviders>
      </body>
    </html>
  );
}
