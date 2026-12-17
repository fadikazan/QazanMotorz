import type { Viewport } from 'next';
import { Cairo } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { SiteBackdrop } from '@/components/site-backdrop';
import { AppProviders } from '@/components/app-providers';
import type { Locale } from '@/i18n/config';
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
    <html lang={locale} dir={dir} data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('qazan-theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();",
          }}
        />
      </head>
      <body className={`${cairo.className} flex min-h-screen flex-col font-sans`}>
        <AppProviders
          initialLocale={locale}
          messagesByLocale={{ ar: messagesAr, en: messagesEn }}
        >
          <SiteBackdrop />
          <div className="relative z-[1] flex min-h-screen flex-col">
            <Header />
            <div className="site-glass-screen flex min-h-0 flex-1 flex-col">
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <WhatsAppButton />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
