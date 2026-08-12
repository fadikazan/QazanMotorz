-- تمويل: حقول عرض ولوقو وتفاصيل
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "slug" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "name_ar" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "name_en" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "logo_url" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "website" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "product_ar" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "product_en" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "formal_name_ar" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "rate_from_label_ar" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "rate_from_label_en" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "details" TEXT;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "is_halal" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "sort_order" INTEGER NOT NULL DEFAULT 0;

UPDATE "financing_partners" SET "name_ar" = "name" WHERE "name_ar" IS NULL;
UPDATE "financing_partners" SET "slug" = 'partner-' || REPLACE("id"::text, '-', '')
  WHERE "slug" IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "financing_partners_tenant_id_slug_key"
  ON "financing_partners" ("tenant_id", "slug");

CREATE INDEX IF NOT EXISTS "financing_partners_tenant_id_is_active_sort_order_idx"
  ON "financing_partners" ("tenant_id", "is_active", "sort_order");

-- تأمين: تفاصيل ضد الغير / شامل
ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "details_third_party" TEXT;
ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "details_comprehensive" TEXT;

ALTER TABLE "car_insurance_prices" ADD COLUMN IF NOT EXISTS "third_party_price" DECIMAL(14,2);
ALTER TABLE "car_insurance_prices" ADD COLUMN IF NOT EXISTS "comprehensive_price" DECIMAL(14,2);

UPDATE "car_insurance_prices"
SET "third_party_price" = "price"
WHERE "third_party_price" IS NULL AND "price" IS NOT NULL;

-- فحص: تفاصيل إضافية
ALTER TABLE "inspection_providers" ADD COLUMN IF NOT EXISTS "details" TEXT;
