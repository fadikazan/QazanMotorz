import { notFound } from 'next/navigation';

// القالب العام يقرأ كوكي أضواء السيارات، فصفحة 404 الثابتة من Next ترجع خطأ 500.
// هذا المسار يلتقط كل رابط غير معروف ويعرض not-found ديناميكياً برمز 404.
export const dynamic = 'force-dynamic';

export default function UnknownPage() {
  notFound();
}
