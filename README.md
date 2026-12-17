# Qazan Motors

منصة رقمية متكاملة لمعرض سيارات — واجهة عامة + لوحة تحكم + API + Worker.

التشغيل محلي بـ Node.js. النشر على السيرفر، والدومين من GoDaddy.

## التشغيل

```bash
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:migrate   # أو: cd packages/db && pnpm exec prisma db push
pnpm db:seed
pnpm dev
```

PostgreSQL يجب أن يكون شغالاً ويطابق `DATABASE_URL` في `.env`. Redis وMeilisearch اختياريان، ومعطّلان في `.env.example` عبر `REDIS_ENABLED=0` و `MEILI_ENABLED=0`.

### الخدمات بعد التشغيل

| الخدمة | الرابط |
|--------|--------|
| **الموقع العام** | http://localhost:3000 |
| **لوحة التحكم** | http://localhost:3001 |
| **API** | http://localhost:4000/v1 |
| **Swagger** | http://localhost:4000/docs |

### بيانات الدخول (بعد Seed)

- **Admin:** `admin@qazanmotors.com` / `Admin@123456`
- **Dealer:** `dealer@qazanmotors.com` / `Dealer@123456`

## هيكل المشروع

```
apps/
  api/       NestJS REST API
  web/       Next.js Storefront (عربي RTL)
  admin/     Next.js Admin Dashboard
  worker/    BullMQ Worker (إشعارات/مهام مجدولة)
packages/
  db/        Prisma schema + seed
  types/     أنواع مشتركة
  config/    إعدادات TypeScript
docs/        وثائق التحليل والتصميم الكاملة
```

## أوامر مفيدة

```bash
pnpm test          # Vitest (API)
pnpm test:e2e      # Playwright (web)
pnpm test:k6       # k6 load test (requires k6 installed)
pnpm db:seed       # بذور البيانات
```

## حالة المشروع

| المرحلة | الحالة |
|---------|--------|
| Phase 0 — التأسيس | مكتمل |
| Phase 1 — المخزون + الموقع | مكتمل |
| Phase 2 — CRM + التمويل | مكتمل |
| Phase 3 — العقود + التحصيل | مكتمل |
| Phase 4 — الجملة + التقارير + الإشعارات | مكتمل |
| Phase 5 — اختبارات + CI | مكتمل (تكاملات خارجية اختيارية) |

## الوثائق

راجع [docs/README.md](docs/README.md) للتحليل الكامل: ERD، API، UX، Roadmap.

## Stack

Next.js 15 · NestJS · PostgreSQL 17 · Prisma · Redis · BullMQ · Meilisearch
