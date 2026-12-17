# Qazan Motors — وثيقة تحليل وتصميم النظام الكاملة

> دراسة وتحليل وتصميم متكامل لمنصة معرض سيارات احترافية، قابلة للتوسع لتصبح منصة **متعددة الفروع ومتعددة الدول (Multi-tenant)**.
>
> الأسواق المستهدفة: **الأردن، مصر، سوريا، العراق** — عربي أولاً (RTL) مع دعم الإنجليزية، ومتعدد العملات (JOD / EGP / SYP / IQD).
>
> الإصدار: 1.0 — تاريخ الإعداد: 2026-06-22 — الحالة: جاهزة للتنفيذ.

---

## 1. الملخص التنفيذي (Executive Summary)

**Qazan Motors** منصة رقمية متكاملة لمعرض سيارات تجمع بين:

- **واجهة عامة (Storefront)** لعرض مخزون السيارات، حاسبة التمويل، طلبات الشراء والتقسيط، التقييم، وحجز المواعيد.
- **نظام إدارة داخلي (Back-office)** يشمل: إدارة المخزون، نظام عملاء CRM، إدارة العملاء المحتملين (Leads)، التمويل والتقسيط، العقود والتوقيع الإلكتروني، التحصيل، البيع بالجملة (B2B)، التقارير، والإشعارات متعددة القنوات.
- **بنية متعددة المستأجرين (Multi-tenant)** جاهزة من اليوم الأول لإضافة فروع/شركات تجارية جديدة وعملات ولغات جديدة دون إعادة بناء.

الهدف: نظام **قابل للتنفيذ مباشرة من فريق تطوير** عبر هذه الوثائق، مع مخططات ERD وMermaid، ومواصفات API، ونظام تصميم UI/UX، وخارطة طريق وSprints.

---

## 2. كيفية قراءة هذه الوثيقة (فهرس الملفات)

| # | الملف | المحتوى |
|---|-------|---------|
| 00 | [README.md](README.md) | الفهرس + الملخص التنفيذي + ملخص الـStack |
| 01 | [01-analysis-and-scope.md](01-analysis-and-scope.md) | تحليل المشروع، النطاق، المتطلبات الوظيفية وغير الوظيفية |
| 02 | [02-user-roles-and-permissions.md](02-user-roles-and-permissions.md) | أنواع المستخدمين، الصلاحيات، مصفوفة RBAC |
| 03 | [03-frontend-and-sitemap.md](03-frontend-and-sitemap.md) | صفحات الموقع العامة، خريطة الموقع، User Flows |
| 04 | [04-business-modules.md](04-business-modules.md) | السيارات، CRM، التمويل، العقود، التحصيل، البيع بالجملة |
| 05 | [05-database-erd.md](05-database-erd.md) | ERD + Database Schema الكامل لكل الجداول |
| 06 | [06-admin-dashboard-and-uiux.md](06-admin-dashboard-and-uiux.md) | لوحة التحكم، الـWidgets، Wireframes، Design System |
| 07 | [07-api-documentation.md](07-api-documentation.md) | توثيق REST API الكامل |
| 08 | [08-notifications-reports-security.md](08-notifications-reports-security.md) | الإشعارات، التقارير، الأمان |
| 09 | [09-tech-stack-roadmap-deployment.md](09-tech-stack-roadmap-deployment.md) | التقنيات، Roadmap، Sprints، Deployment، Maintenance |
| 10 | [10-user-stories.md](10-user-stories.md) | User Stories بصيغة Agile |

---

## 3. ملخص حزمة التقنيات المختارة (Tech Stack — 2026)

> التبرير الكامل لكل اختيار في [09-tech-stack-roadmap-deployment.md](09-tech-stack-roadmap-deployment.md).

| الطبقة | التقنية | السبب المختصر |
|--------|---------|----------------|
| Monorepo | **Turborepo + pnpm** | مشاركة الأنواع والكود بين الواجهة والـAPI، بناء متسارع بالكاش |
| Frontend | **Next.js 15 (App Router, RSC) + React 19 + TypeScript** | SSR/SEO قوي لصفحات السيارات، أداء عالٍ، RSC |
| UI | **Tailwind CSS v4 + shadcn/ui + Radix** | نظام تصميم سريع، قابل للوصول (a11y)، دعم RTL |
| i18n / RTL | **next-intl** | تعدد اللغات (عربي/إنجليزي) وRTL بشكل أصلي |
| State/Data | **TanStack Query + Zustand + React Hook Form + Zod** | إدارة بيانات الخادم والنماذج والتحقق |
| Backend | **NestJS (Node 22, TypeScript)** | معماري Modular، RBAC، Guards، Validation، WebSockets |
| Database | **PostgreSQL 17 + Prisma ORM** | علاقات معقدة، معاملات مالية، Multi-tenant عبر RLS |
| Cache/Queue | **Redis + BullMQ** | كاش، أقفال، طوابير للإشعارات والـPDF والمهام المجدولة |
| Search | **Meilisearch** | بحث فوري وفلاتر متقدمة على مخزون السيارات |
| Storage/CDN | **S3-compatible (Cloudflare R2) + imgproxy/CDN** | تخزين الصور/الوثائق + معالجة الصور |
| Video | **Cloudflare Stream / Mux** | رفع وبث فيديوهات السيارات بكفاءة |
| PDF/العقود | **Puppeteer + react-pdf + Documenso (E-Sign)** | توليد عقود PDF وتوقيع إلكتروني |
| المصادقة | **JWT (Access+Refresh) + RBAC + TOTP 2FA** | أمان قوي وأدوار دقيقة |
| الإشعارات | **WhatsApp Cloud API + Infobip/Twilio (SMS) + Resend (Email) + FCM (Push)** | تغطية متعددة الدول والقنوات |
| المراقبة | **Sentry + OpenTelemetry + Grafana/Prometheus** | تتبع الأخطاء والأداء |
| البنية | **Node.js على السيرفر + GoDaddy للدومين + GitHub Actions** | تشغيل أصلي للخدمات |

---

## 4. المخطط المعماري عالي المستوى (High-Level Architecture)

```mermaid
flowchart TB
    subgraph clients [العملاء]
        Web[Storefront - Next.js]
        AdminUI[Admin Dashboard - Next.js]
        MobilePWA[PWA - الهاتف]
    end

    subgraph edge [طبقة الحافة]
        CDN[CDN / WAF]
        Gateway[API Gateway - Nginx]
    end

    subgraph backend [الخدمات الخلفية - NestJS]
        Auth[Auth and RBAC]
        CarsSvc[Cars and Inventory]
        CRMSvc[CRM and Leads]
        FinanceSvc[Financing]
        ContractsSvc[Contracts and E-Sign]
        CollectionsSvc[Collections]
        WholesaleSvc[Wholesale B2B]
        NotifySvc[Notifications]
        ReportsSvc[Reports]
    end

    subgraph data [طبقة البيانات]
        PG[(PostgreSQL 17)]
        Redis[(Redis)]
        Meili[(Meilisearch)]
        S3[(Object Storage R2)]
    end

    subgraph external [تكاملات خارجية]
        Banks[بنوك وشركات تمويل]
        WA[WhatsApp Cloud API]
        SMS[SMS Gateway]
        Pay[بوابات الدفع الإقليمية]
    end

    Web --> CDN --> Gateway
    AdminUI --> Gateway
    MobilePWA --> Gateway
    Gateway --> Auth
    Gateway --> CarsSvc
    Gateway --> CRMSvc
    Gateway --> FinanceSvc
    Gateway --> ContractsSvc
    Gateway --> CollectionsSvc
    Gateway --> WholesaleSvc
    Gateway --> ReportsSvc

    backend --> PG
    backend --> Redis
    CarsSvc --> Meili
    backend --> S3
    FinanceSvc --> Banks
    NotifySvc --> WA
    NotifySvc --> SMS
    CollectionsSvc --> Pay
    NotifySvc --> Redis
```

---

## 5. مبادئ التصميم الحاكمة

1. **Multi-tenant أولاً:** كل سجل مرتبط بـ`tenant_id` (فرع/شركة) مع عزل بيانات عبر Postgres RLS.
2. **متعدد العملات واللغات:** كل المبالغ تُخزَّن بعملة + سعر صرف لحظة العملية؛ كل النصوص قابلة للترجمة.
3. **Audit-by-default:** كل عملية حساسة تُسجَّل في `AuditLogs`.
4. **API-first:** الواجهات تستهلك نفس REST API الموثقة (جاهزة لتطبيق جوال مستقبلًا).
5. **قابلية التوسع:** خدمات معيارية + طوابير غير متزامنة + كاش + بحث مخصص.
6. **الأمان والامتثال:** RBAC دقيق، 2FA، تشفير، نسخ احتياطي، وامتثال للفوترة الإلكترونية حسب كل دولة.
