ALTER TABLE "valuation_requests" ADD COLUMN IF NOT EXISTS "inspection_images" TEXT[] DEFAULT ARRAY[]::TEXT[];
