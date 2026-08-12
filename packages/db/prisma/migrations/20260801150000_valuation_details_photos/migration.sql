-- توسيع طلبات التقييم: تفاصيل السيارة + صور خارج/داخل
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "trim_name" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "color_exterior" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "color_interior" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "fuel_type" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "transmission" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "body_type" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "plate_number" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "vin" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "city" TEXT;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "has_accident" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "keys_count" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "exterior_images" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "interior_images" TEXT[] DEFAULT ARRAY[]::TEXT[];
