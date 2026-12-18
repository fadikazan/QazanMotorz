import { Cairo } from 'next/font/google';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-cairo',
});

export const metadata = {
  title: 'Qazan Motors — لوحة التحكم',
  description: 'Admin dashboard for Qazan Motors',
  applicationName: 'Admin Qazan Motors',
  appleWebApp: { capable: true, title: 'Admin Qazan Motors', statusBarStyle: 'black' as const },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} ${cairo.className} font-sans`}>{children}</body>
    </html>
  );
}
