import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { defaultLocale, locales } from './i18n/config';

const intl = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});

export default function middleware(request: NextRequest) {
  const response = intl(request);
  // تحويلات اللغة تعتمد على الكوكي — Apache يضيف كاش شهر لأي رد بلا Cache-Control
  if (response.status >= 300 && response.status < 400) {
    response.headers.set('Cache-Control', 'no-store');
  }
  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
