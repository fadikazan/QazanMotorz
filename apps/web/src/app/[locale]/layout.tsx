import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // الروابط التي فيها نقطة (مثل ‎/x.png) لا تمر على middleware فتصل هنا كأنها لغة
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);
  return children;
}
