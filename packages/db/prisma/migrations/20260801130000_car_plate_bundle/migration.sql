-- AlterTable: باقة سيارة + رقم مميز
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bundle_active" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bundle_plate_id" TEXT;
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bundle_plate_number" TEXT;
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bundle_plate_price" DECIMAL(14,2);
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bundle_price" DECIMAL(14,2);

CREATE INDEX IF NOT EXISTS "cars_bundle_plate_id_bundle_active_idx"
  ON "cars" ("bundle_plate_id", "bundle_active");
