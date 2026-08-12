-- شركات كفالة السيارات (حرة فقط)
CREATE TABLE IF NOT EXISTS "warranty_companies" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name_ar" TEXT NOT NULL,
  "name_en" TEXT NOT NULL,
  "logo_url" TEXT NOT NULL,
  "website" TEXT,
  "description" TEXT,
  "details" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "warranty_companies_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "warranty_companies_tenant_id_slug_key"
  ON "warranty_companies" ("tenant_id", "slug");

CREATE INDEX IF NOT EXISTS "warranty_companies_tenant_id_is_active_sort_order_idx"
  ON "warranty_companies" ("tenant_id", "is_active", "sort_order");

DO $$ BEGIN
  ALTER TABLE "warranty_companies"
    ADD CONSTRAINT "warranty_companies_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "car_warranty_prices" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "car_id" UUID NOT NULL,
  "company_id" UUID NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "car_warranty_prices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "car_warranty_prices_car_id_company_id_key"
  ON "car_warranty_prices" ("car_id", "company_id");

CREATE INDEX IF NOT EXISTS "car_warranty_prices_company_id_idx"
  ON "car_warranty_prices" ("company_id");

DO $$ BEGIN
  ALTER TABLE "car_warranty_prices"
    ADD CONSTRAINT "car_warranty_prices_car_id_fkey"
    FOREIGN KEY ("car_id") REFERENCES "cars"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "car_warranty_prices"
    ADD CONSTRAINT "car_warranty_prices_company_id_fkey"
    FOREIGN KEY ("company_id") REFERENCES "warranty_companies"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

INSERT INTO "warranty_companies" (
  "tenant_id", "slug", "name_ar", "name_en", "logo_url", "website", "description", "details", "is_active", "sort_order"
)
SELECT t.id, v.slug, v.name_ar, v.name_en, v.logo_url, v.website, v.description, v.details, true, v.sort_order
FROM "tenants" t
CROSS JOIN (
  VALUES
    (
      'autohub',
      'أوتو هب',
      'Auto Hub',
      '/brand/warranty/autohub.svg',
      NULL,
      'كفالة سيارات مرخّصة في الأردن',
      'شركة كفالة مرخّصة تقدّم تغطية كفالة للسيارات الحرة وفق شروط واضحة ومدد قابلة للاختيار.',
      1
    )
) AS v(slug, name_ar, name_en, logo_url, website, description, details, sort_order)
ON CONFLICT ("tenant_id", "slug") DO NOTHING;
