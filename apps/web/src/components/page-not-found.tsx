import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getCatalogVisibility } from '@/lib/api';

/** صفحة الروابط الخاطئة أو الأقسام المخفية — تُعرض داخل قالب الموقع وبلغة الزائر */
export async function PageNotFound() {
  const [locale, catalog] = await Promise.all([getLocale(), getCatalogVisibility()]);
  const isEn = locale === 'en';

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-extrabold text-foreground">
        {isEn ? 'Page not found' : 'الصفحة غير موجودة'}
      </h1>
      <p className="text-sm leading-7 text-muted-foreground">
        {isEn
          ? 'The link may be wrong, or the car or page is no longer available.'
          : 'قد يكون الرابط خاطئاً، أو أن السيارة أو الصفحة لم تعد متاحة.'}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        {/* قسم السيارات قد يكون مخفياً من لوحة الإدارة، فلا نرسل الزائر إلى صفحة مغلقة */}
        {catalog.cars && (
          <Link
            href="/inventory"
            className="rounded-xl border border-accent bg-accent/15 px-6 py-3 text-sm font-bold text-accent"
          >
            {isEn ? 'Browse cars' : 'تصفّح السيارات'}
          </Link>
        )}
        <Link
          href="/"
          className="rounded-xl border border-border px-6 py-3 text-sm font-bold text-foreground"
        >
          {isEn ? 'Home page' : 'الصفحة الرئيسية'}
        </Link>
      </div>
    </div>
  );
}
