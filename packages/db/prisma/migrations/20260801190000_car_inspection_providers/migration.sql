-- مزوّدو فحص السيارات + أسعار لكل سيارة
CREATE TABLE IF NOT EXISTS "inspection_providers" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name_ar" TEXT NOT NULL,
  "name_en" TEXT NOT NULL,
  "logo_url" TEXT NOT NULL,
  "website" TEXT,
  "description" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "inspection_providers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "inspection_providers_tenant_id_slug_key"
  ON "inspection_providers" ("tenant_id", "slug");

CREATE INDEX IF NOT EXISTS "inspection_providers_tenant_id_is_active_sort_order_idx"
  ON "inspection_providers" ("tenant_id", "is_active", "sort_order");

DO $$ BEGIN
  ALTER TABLE "inspection_providers"
    ADD CONSTRAINT "inspection_providers_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "car_inspection_prices" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "car_id" UUID NOT NULL,
  "provider_id" UUID NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "car_inspection_prices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "car_inspection_prices_car_id_provider_id_key"
  ON "car_inspection_prices" ("car_id", "provider_id");

CREATE INDEX IF NOT EXISTS "car_inspection_prices_provider_id_idx"
  ON "car_inspection_prices" ("provider_id");

DO $$ BEGIN
  ALTER TABLE "car_inspection_prices"
    ADD CONSTRAINT "car_inspection_prices_car_id_fkey"
    FOREIGN KEY ("car_id") REFERENCES "cars"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "car_inspection_prices"
    ADD CONSTRAINT "car_inspection_prices_provider_id_fkey"
    FOREIGN KEY ("provider_id") REFERENCES "inspection_providers"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Seed: أوتوسكور + الشريف لكل مستأجر
INSERT INTO "inspection_providers" (
  "tenant_id", "slug", "name_ar", "name_en", "logo_url", "website", "description", "is_active", "sort_order"
)
SELECT t.id, v.slug, v.name_ar, v.name_en, v.logo_url, v.website, v.description, true, v.sort_order
FROM "tenants" t
CROSS JOIN (
  VALUES
    (
      'autoscore',
      'فحص أوتوسكور',
      'AutoScore Inspection',
      '/brand/inspection/autoscore.svg',
      NULL,
      'فحص فني شامل مع تقرير رقمي للسيارة',
      1
    ),
    (
      'alsharif',
      'فحص الشريف',
      'Al-Sharif Inspection',
      '/brand/inspection/alsharif.svg',
      NULL,
      'فحص معتمد قبل الشراء مع تقرير مفصّل',
      2
    )
) AS v(slug, name_ar, name_en, logo_url, website, description, sort_order)
ON CONFLICT ("tenant_id", "slug") DO NOTHING;
