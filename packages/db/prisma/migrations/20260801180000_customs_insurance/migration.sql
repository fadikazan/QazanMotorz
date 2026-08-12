-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "CustomsStatus" AS ENUM ('free', 'cleared');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AlterTable: تصنيف جمركي للسيارة
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "customs_status" "CustomsStatus" NOT NULL DEFAULT 'cleared';

CREATE INDEX IF NOT EXISTS "cars_tenant_id_customs_status_idx"
  ON "cars" ("tenant_id", "customs_status");

-- CreateTable: شركات تأمين إسلامية
CREATE TABLE IF NOT EXISTS "insurance_companies" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name_ar" TEXT NOT NULL,
  "name_en" TEXT NOT NULL,
  "logo_url" TEXT NOT NULL,
  "website" TEXT,
  "is_islamic" BOOLEAN NOT NULL DEFAULT true,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "insurance_companies_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "insurance_companies_tenant_id_slug_key"
  ON "insurance_companies" ("tenant_id", "slug");

CREATE INDEX IF NOT EXISTS "insurance_companies_tenant_id_is_active_sort_order_idx"
  ON "insurance_companies" ("tenant_id", "is_active", "sort_order");

DO $$ BEGIN
  ALTER TABLE "insurance_companies"
    ADD CONSTRAINT "insurance_companies_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- CreateTable: سعر تأمين لكل سيارة × شركة
CREATE TABLE IF NOT EXISTS "car_insurance_prices" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "car_id" UUID NOT NULL,
  "company_id" UUID NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "car_insurance_prices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "car_insurance_prices_car_id_company_id_key"
  ON "car_insurance_prices" ("car_id", "company_id");

CREATE INDEX IF NOT EXISTS "car_insurance_prices_company_id_idx"
  ON "car_insurance_prices" ("company_id");

DO $$ BEGIN
  ALTER TABLE "car_insurance_prices"
    ADD CONSTRAINT "car_insurance_prices_car_id_fkey"
    FOREIGN KEY ("car_id") REFERENCES "cars"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "car_insurance_prices"
    ADD CONSTRAINT "car_insurance_prices_company_id_fkey"
    FOREIGN KEY ("company_id") REFERENCES "insurance_companies"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Seed شركات تأمين إسلامية لكل مستأجر موجود
INSERT INTO "insurance_companies" (
  "tenant_id", "slug", "name_ar", "name_en", "logo_url", "website", "is_islamic", "is_active", "sort_order"
)
SELECT t.id, v.slug, v.name_ar, v.name_en, v.logo_url, v.website, true, true, v.sort_order
FROM "tenants" t
CROSS JOIN (
  VALUES
    (
      'islamic-insurance',
      'الشركة الإسلامية للتأمين',
      'Islamic Insurance Company',
      '/brand/insurance/islamic-insurance.svg',
      'https://www.islamicinsurance.jo/',
      1
    ),
    (
      'first-takaful',
      'الأولى للتكافل',
      'First Takaful',
      '/brand/insurance/first-takaful.svg',
      NULL,
      2
    ),
    (
      'jordan-takaful',
      'التكافل الأردنية',
      'Jordan Takaful',
      '/brand/insurance/jordan-takaful.svg',
      NULL,
      3
    )
) AS v(slug, name_ar, name_en, logo_url, website, sort_order)
ON CONFLICT ("tenant_id", "slug") DO NOTHING;
