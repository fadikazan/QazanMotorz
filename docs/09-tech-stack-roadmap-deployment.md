# 09 — التقنيات، خارطة الطريق، النشر، والصيانة

## السادس عشر: التقنيات المقترحة (مع التبرير)

| الطبقة | التقنية | التبرير |
|--------|---------|---------|
| **Monorepo** | Turborepo + pnpm | مشاركة الأنواع (types) وعقود الـAPI بين الواجهة والخادم، بناء بالكاش وأسرع CI |
| **Frontend** | Next.js 15 (App Router/RSC) + React 19 + TypeScript | SSR/ISR ممتاز لـSEO صفحات السيارات، أداء عالٍ، Server Components تقلل JS |
| **UI** | Tailwind CSS v4 + shadcn/ui + Radix UI | تطوير سريع، مكوّنات قابلة للوصول، دعم RTL والوضع الداكن |
| **i18n** | next-intl | تعدد اللغات وRTL بشكل أصلي مع RSC |
| **النماذج/الحالة** | React Hook Form + Zod + TanStack Query + Zustand | تحقق قوي، إدارة بيانات الخادم والكاش، حالة عميل خفيفة |
| **Backend** | NestJS (Node 22) + TypeScript | معماري Modular، DI، Guards للـRBAC، Pipes للتحقق، WebSockets، مناسب لأنظمة المؤسسات |
| **ORM/DB** | Prisma + PostgreSQL 17 | علاقات معقدة، معاملات مالية ACID، Migrations، RLS للعزل |
| **Cache/Jobs** | Redis + BullMQ | كاش، أقفال موزّعة، طوابير للإشعارات/الـPDF/المهام المجدولة (تذكير الأقساط) |
| **Search** | Meilisearch | بحث فوري بأخطاء مطبعية وفلاتر متقدمة على المخزون |
| **Storage/CDN** | Cloudflare R2 (S3) + imgproxy | تخزين رخيص بدون رسوم خروج + معالجة صور تلقائية |
| **Video** | Cloudflare Stream / Mux | بث ورفع فيديوهات السيارات بكفاءة |
| **PDF/E-Sign** | Puppeteer + react-pdf + Documenso | عقود PDF + توقيع إلكتروني self-hosted |
| **Auth** | Passport + JWT + Argon2 + TOTP | أمان قوي وأدوار دقيقة |
| **الإشعارات** | WhatsApp Cloud API + Infobip/Twilio + Resend + FCM | تغطية القنوات والدول |
| **Observability** | Sentry + OpenTelemetry + Grafana/Prometheus + Loki | أخطاء، تتبّع، مقاييس، سجلات |
| **CI/CD** | GitHub Actions + Docker + Trivy | اختبار/بناء/فحص أمني/نشر آلي |
| **Infra** | Docker Compose (MVP) → Kubernetes (توسّع) على Hetzner/AWS؛ Vercel للواجهة | تكلفة منخفضة بداية، توسّع لاحق |
| **Testing** | Vitest/Jest + Playwright + k6 | وحدة/تكامل/E2E/حمل |

### معمارية الكود (Monorepo)
```
qazan-motors/
  apps/
    web/         # Next.js Storefront + بوابات (عميل/مالك/جملة)
    admin/       # Next.js Admin Dashboard
    api/         # NestJS API
    worker/      # BullMQ workers (إشعارات/تقارير/تذكيرات)
  packages/
    ui/          # مكوّنات مشتركة (shadcn)
    types/       # أنواع + DTOs + Zod schemas مشتركة
    config/      # إعدادات (eslint/ts/tailwind)
    db/          # Prisma schema + migrations
```

---

## مخرج 12: خارطة الطريق (Development Roadmap)

```mermaid
flowchart LR
    P0[Phase 0: التأسيس] --> P1[Phase 1: الواجهة والمخزون]
    P1 --> P2[Phase 2: CRM والتمويل]
    P2 --> P3[Phase 3: العقود والتحصيل]
    P3 --> P4[Phase 4: الجملة والتقارير]
    P4 --> P5[Phase 5: الإطلاق والتوسّع]
```

| المرحلة | المخرجات الرئيسية | المدة التقديرية |
|--------|--------------------|------------------|
| Phase 0 — التأسيس | Monorepo, CI/CD, Auth+RBAC, Multi-tenant, Design System, DB Schema | 3 أسابيع |
| Phase 1 — الواجهة والمخزون | المخزون + تفاصيل السيارة + بحث + الصفحات العامة + SEO | 4 أسابيع |
| Phase 2 — CRM والتمويل | العملاء/Leads/Timeline + حاسبة وطلبات التمويل + تكامل جهة واحدة | 4 أسابيع |
| Phase 3 — العقود والتحصيل | قوالب/PDF/توقيع + جداول الأقساط + الدفعات + التذكيرات | 4 أسابيع |
| Phase 4 — الجملة والتقارير | بوابة B2B + قوائم الأسعار + التقارير واللوحات + الإشعارات الكاملة | 3 أسابيع |
| Phase 5 — الإطلاق | اختبارات حمل/أمان، تدريب، نشر إنتاجي، مراقبة | 2 أسبوع |

> الإجمالي التقديري: ~20 أسبوعًا (≈5 أشهر) لفريق 4–6 أفراد.

## مخرج 13: خطة الـSprints (أسبوعان لكل Sprint)
| Sprint | التركيز | أهم القصص |
|--------|---------|-----------|
| S1 | التأسيس | Auth, RBAC, Tenants, CI/CD, DB |
| S2 | المخزون (Backend) | CRUD سيارات + وسائط + Meili |
| S3 | الواجهة العامة | الرئيسية + المخزون + التفاصيل + SEO |
| S4 | CRM | العملاء + Leads + Timeline + Kanban |
| S5 | التمويل | الحاسبة + الطلبات + تكامل بنك |
| S6 | العقود | القوالب + PDF + التوقيع + الأرشفة |
| S7 | التحصيل | جداول الأقساط + الدفعات + المتأخرات + التذكيرات |
| S8 | الجملة B2B | الكتالوج + الطلبات + العقود الإطارية |
| S9 | التقارير واللوحات | KPIs + المخططات + التصدير |
| S10 | التصلّب والإطلاق | الإشعارات الكاملة + اختبارات + نشر |

---

## مخرج 14: معمارية النشر (Deployment Architecture)

```mermaid
flowchart TB
    Users((المستخدمون)) --> CF[Cloudflare CDN + WAF]
    CF --> Vercel[Vercel: web + admin]
    CF --> LB[Load Balancer]
    LB --> API1[NestJS API - حاويات]
    LB --> API2[NestJS API - حاويات]
    API1 --> PG[(PostgreSQL Primary)]
    PG --> PGR[(Read Replica)]
    API1 --> Redis[(Redis)]
    API1 --> Meili[(Meilisearch)]
    Worker[BullMQ Workers] --> Redis
    Worker --> PG
    API1 --> R2[(Cloudflare R2)]
    subgraph Observability
        Sentry
        Grafana
    end
    API1 --> Sentry
    API1 --> Grafana
```

- **البيئات:** Dev → Staging → Production، لكلٍّ Tenant بيانات منفصلة.
- **الأسرار:** عبر Secrets Manager/Doppler. **الترحيل:** Prisma migrate في خط CI.
- **التوسّع:** API بلا حالة (Stateless) خلف Load Balancer + Read Replica + Auto-scaling.

## مخرج 15: خطة الصيانة (Maintenance Plan)
- **مراقبة 24/7:** تنبيهات (Sentry/Grafana) على الأخطاء والأداء وطول الطوابير.
- **تحديثات أمنية:** تحديث الاعتماديات شهريًا + فحص Trivy/Dependabot أسبوعيًا.
- **نسخ احتياطي:** يومي + اختبار استعادة ربع سنوي.
- **SLA دعم:** أولوية حرجة ≤2h، عالية ≤8h، عادية ≤2 يوم عمل.
- **إصدارات:** Semantic Versioning + Changelog + نوافذ صيانة معلنة.
- **مراجعات دورية:** أداء قاعدة البيانات والفهارس، تنظيف الوسائط غير المستخدمة، مراجعة الصلاحيات.
