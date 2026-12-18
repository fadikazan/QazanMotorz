-- AlterTable
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "price_includes_tax" BOOLEAN;
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "price_includes_transfer" BOOLEAN;
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "insurance_type" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "car_price_alerts" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "car_id" UUID NOT NULL,
    "phone" TEXT NOT NULL,
    "name" TEXT,
    "price_at_subscribe" DECIMAL(14,2) NOT NULL,
    "notified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "car_price_alerts_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "car_price_alerts_car_id_phone_key" ON "car_price_alerts"("car_id", "phone");
CREATE INDEX IF NOT EXISTS "car_price_alerts_tenant_id_idx" ON "car_price_alerts"("tenant_id");
DO $$ BEGIN
  ALTER TABLE "car_price_alerts" ADD CONSTRAINT "car_price_alerts_car_id_fkey" FOREIGN KEY ("car_id") REFERENCES "cars"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
