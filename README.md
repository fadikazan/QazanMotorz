# Qazan Motors

منصة رقمية متكاملة لمعرض سيارات — واجهة عامة + لوحة تحكم + API + Worker.

## التشغيل بـ Docker (موصى به)

```bash
# 1. انسخ ملف البيئة
cp .env.example .env

# 2. شغّل كل الخدمات
docker compose up -d --build

# 3. تابع السجلات
docker compose logs -f api
```

### الخدمات بعد التشغيل

| الخدمة | الرابط |
|--------|--------|
| **الموقع العام** | http://localhost:3000 |
| **لوحة التحكم** | http://localhost:3001 |
| **API** | http://localhost:4000/v1 |
| **Swagger** | http://localhost:4000/docs |
| **Meilisearch** | http://localhost:7700 |

### بيانات الدخول (بعد Seed)

- **Admin:** `admin@qazanmotors.com` / `Admin@123456`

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

## التطوير المحلي (بدون Docker)

```bash
pnpm install
cp .env.example .env
docker compose up -d postgres redis meilisearch
pnpm db:generate
pnpm db:migrate   # أو: cd packages/db && pnpm exec prisma db push
pnpm db:seed
pnpm dev
```

## أوامر مفيدة

```bash
pnpm test          # Vitest (API)
pnpm test:e2e      # Playwright (web)
pnpm test:k6       # k6 load test (requires k6 installed)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d  # إنتاج
```

## حالة المشروع

| المرحلة | الحالة |
|---------|--------|
| Phase 0 — التأسيس | مكتمل |
| Phase 1 — المخزون + الموقع | مكتمل |
| Phase 2 — CRM + التمويل | مكتمل |
| Phase 3 — العقود + التحصيل | مكتمل |
| Phase 4 — الجملة + التقارير + الإشعارات | مكتمل |
| Phase 5 — اختبارات + CI + Docker prod | مكتمل (تكاملات خارجية اختيارية) |

**بيانات إضافية (Seed):** `dealer@qazanmotors.com` / `Dealer@123456`

```bash
pnpm docker:up      # تشغيل Docker
pnpm docker:down    # إيقاف Docker
pnpm docker:logs    # السجلات
pnpm db:seed        # بذور البيانات
```

## الوثائق

راجع [docs/README.md](docs/README.md) للتحليل الكامل: ERD، API، UX، Roadmap.

## Stack

Next.js 15 · NestJS · PostgreSQL 17 · Prisma · Redis · BullMQ · Meilisearch · Docker
