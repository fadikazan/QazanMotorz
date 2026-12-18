import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

const UPDATED = '18/12/2026';

const SOURCES = [
  { n: 1, label: 'إدارة ترخيص السواقين والمركبات — دليل خدمة نقل ملكية ركوب صغير (نسخة 2023)', url: 'http://web.archive.org/web/20230603235131/https://www.dvld.gov.jo/service/transfer-of-vehicle-ownership-small-vehicle/' },
  { n: 2, label: 'قانون السير رقم 49 لسنة 2008 وتعديلاته — مديرية الأمن العام', url: 'https://psd.gov.jo/media/devj2owl/قانون-السير.pdf' },
  { n: 3, label: 'وزارة الاقتصاد الرقمي — الوثائق المطلوبة في مراكز الخدمات الحكومية', url: 'https://www.modee.gov.jo/AR/Pages/The_required_documents' },
  { n: 4, label: 'إدارة الترخيص — اعتماد الرخص الإلكترونية اعتباراً من 2/8/2026', url: 'https://dvld.gov.jo/Ar/NewsDetails/إدارة_ترخيص_السواقين_والمركبات_تعلن_عن_اعتماد_الرخص_والوثائق_الإلكترونية_وإيقاف_إصدار_القسائم_البلاستيكية_والورقية_اعتباراً_من_282026' },
  { n: 5, label: 'إدارة الترخيص — الأنظمة (نظام الرسوم وتعديلاته)', url: 'https://www.dvld.gov.jo/AR/List/الأنظمة' },
  { n: 6, label: 'تطبيق سند — الخدمات الحكومية الإلكترونية', url: 'https://www.sanad.gov.jo/ar/landing' },
  { n: 7, label: 'إدارة الترخيص — الأسئلة الشائعة عن الفحص الفني (نسخة 2023)', url: 'http://web.archive.org/web/20231207143550/https://www.dvld.gov.jo/media-center/أسئلة-شائعة/' },
  { n: 8, label: 'مديرية الأمن العام — الاستعلام عن المخالفات والتعاميم', url: 'https://psd.gov.jo/ar-jo/المحتوى/خدمات-مرورية/الاستعلام-عن-المخالفات-المرورية-والتعاميم/' },
  { n: 9, label: 'دائرة الجمارك — الاستفسار عن الرسوم الجمركية للسيارات', url: 'https://services.customs.gov.jo/vehicle_value/load_page.aspx' },
] as const;

type Item = { text: string; src: number[] };

const SECTIONS: Array<{ title: string; items: Item[]; ordered?: boolean }> = [
  {
    title: 'شروط نقل الملكية',
    items: [
      { text: 'أن تكون المركبة مرخّصة، وليس عليها حجز قضائي أو تعميم.', src: [1] },
      { text: 'عقد تأمين باسم المشتري.', src: [1] },
      { text: 'المركبة المرهونة لا تُنقل ملكيتها إلا بعد فك الرهن أو موافقة الدائن.', src: [2] },
      { text: 'حضور البائع والمشتري شخصياً أو بوكالة. الوكالات المتعلقة بالمركبات تُعتمد خمس سنوات من تاريخ إصدارها.', src: [1, 2] },
    ],
  },
  {
    title: 'الوثائق المطلوبة',
    items: [
      { text: 'رخصة المركبة.', src: [1, 3] },
      { text: 'هوية سارية للبائع والمشتري، أو جواز سفر وإقامة لغير الأردني.', src: [1, 3] },
      { text: 'سجل تجاري إذا كان أحد الطرفين شركة.', src: [1] },
    ],
  },
  {
    title: 'خطوات المعاملة في قسم الترخيص',
    ordered: true,
    items: [
      { text: 'تعبئة نموذج نقل الملكية.', src: [1] },
      { text: 'دفع المخالفات المسجّلة على المركبة إن وُجدت.', src: [1] },
      { text: 'ترحيل عقد التأمين باسم المشتري.', src: [1] },
      { text: 'التدقيق ودفع الرسوم.', src: [1] },
      { text: 'إصدار الرخصة باسم المالك الجديد. منذ 2/8/2026 تصدر الرخص إلكترونياً (QR) عبر تطبيق سند.', src: [1, 4] },
    ],
  },
  {
    title: 'الرسوم',
    items: [
      { text: 'رسم نقل الملكية الإضافي يُحسب حسب سعة المحرك وعمر المركبة، بحسب نظام الرسوم النافذ.', src: [5] },
      { text: 'الكلفة الكاملة تشمل أيضاً رسوم المعاملة والتأمين والمخالفات، وتُحسب عند المعاملة.', src: [1, 5] },
    ],
  },
  {
    title: 'الترخيص السنوي',
    items: [
      { text: 'لا تُرخَّص المركبة ولا يُجدَّد ترخيصها دون تأمين إلزامي يغطي مدة الترخيص.', src: [2] },
      { text: 'تجديد رخصة «خصوصي — ركوب صغير» متاح عبر تطبيق سند: تُدفع المخالفات والتأمين أولاً، ثم رسوم الرخصة في نفس اليوم.', src: [6] },
      { text: 'التجديد في المراكز يتطلب اجتياز الفحص الفني أو أن تكون المركبة معفاة منه.', src: [3] },
      { text: 'الفحص الفني للخصوصي: مرة كل سنتين إن كان عمرها 10 سنوات أو أقل، وسنوياً إن زاد عمرها على 10 سنوات.', src: [7] },
    ],
  },
  {
    title: 'قبل أن تشتري',
    items: [
      { text: 'اطلب من البائع استخراج «القيود على المركبة» و«الحالة التاريخية» من تطبيق سند: الرهن والحجز والقيود الجمركية. هذه الخدمات متاحة للمالك فقط.', src: [6] },
      { text: 'استعلم عن المخالفات والتعاميم على المركبة.', src: [8] },
      { text: 'السيارة «الحرة» تحتاج بياناً جمركياً ودفع الرسوم قبل تسجيلها وترخيصها. لتقدير الرسوم استخدم أداة الجمارك الرسمية.', src: [9] },
      { text: 'لا تنتقل الملكية قانونياً إلا بتسجيلها لدى إدارة الترخيص، فلا تدفع كامل المبلغ قبل التحقق.', src: [2] },
    ],
  },
];

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'دليل نقل الملكية والترخيص في الأردن — قازان موتورز',
    description: 'الشروط والوثائق وخطوات نقل ملكية السيارة والترخيص السنوي في الأردن، من المصادر الرسمية.',
  };
}

export default async function OwnershipTransferGuide() {
  const isEn = (await getLocale()) === 'en';
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-3xl px-4 py-10">
      {isEn && (
        <p dir="ltr" className="mb-4 text-sm text-foreground/60">
          This guide is available in Arabic only.
        </p>
      )}
      <h1 className="font-display text-3xl font-bold text-foreground">دليل نقل الملكية والترخيص في الأردن</h1>
      <p className="mt-2 text-sm text-foreground/60">آخر تحديث: {UPDATED}</p>
      <p className="mt-4 text-foreground/80">
        ملخص قصير للمشتري من مصادر رسمية أردنية، والأرقام بين المعقوفين تشير إلى المصدر. الإجراءات والرسوم قد تتغير،
        فتأكد من إدارة الترخيص قبل المعاملة.
      </p>

      {SECTIONS.map((sec) => {
        const List = sec.ordered ? 'ol' : 'ul';
        return (
          <section key={sec.title} className="mt-8">
            <h2 className="mb-3 text-xl font-bold text-foreground">{sec.title}</h2>
            <List className={`space-y-2 ps-5 text-foreground/85 ${sec.ordered ? 'list-decimal' : 'list-disc'}`}>
              {sec.items.map((it) => (
                <li key={it.text}>
                  {it.text}{' '}
                  {it.src.map((n) => (
                    <a key={n} href={`#src-${n}`} className="text-xs font-semibold text-accent">
                      [{n}]
                    </a>
                  ))}
                </li>
              ))}
            </List>
          </section>
        );
      })}

      <section className="mt-10 border-t border-accent/15 pt-6">
        <h2 className="mb-3 text-lg font-bold text-foreground">المصادر</h2>
        <ol className="space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.n} id={`src-${s.n}`}>
              <span className="text-foreground/50">[{s.n}] </span>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-8 text-sm text-foreground/70">
        عندك سؤال عن سيارة معيّنة؟{' '}
        <Link href="/inventory" className="font-semibold text-accent hover:underline">
          تصفّح السيارات
        </Link>{' '}
        أو{' '}
        <Link href="/contact" className="font-semibold text-accent hover:underline">
          تواصل معنا
        </Link>
        .
      </p>
    </div>
  );
}
