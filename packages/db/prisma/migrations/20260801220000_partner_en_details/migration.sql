-- ترجمات إنجليزية للتفاصيل (الإدخال عربي فقط — الترجمة عند الحفظ)
ALTER TABLE "financing_partners" ADD COLUMN IF NOT EXISTS "details_en" TEXT;

ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "description_en" TEXT;
ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "details_third_party_en" TEXT;
ALTER TABLE "insurance_companies" ADD COLUMN IF NOT EXISTS "details_comprehensive_en" TEXT;

ALTER TABLE "inspection_providers" ADD COLUMN IF NOT EXISTS "description_en" TEXT;
ALTER TABLE "inspection_providers" ADD COLUMN IF NOT EXISTS "details_en" TEXT;

ALTER TABLE "warranty_companies" ADD COLUMN IF NOT EXISTS "description_en" TEXT;
ALTER TABLE "warranty_companies" ADD COLUMN IF NOT EXISTS "details_en" TEXT;
