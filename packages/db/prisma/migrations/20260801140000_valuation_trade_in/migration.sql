-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "ValuationCondition" AS ENUM ('excellent', 'good', 'fair', 'poor');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ValuationRequestStatus" AS ENUM ('new', 'contacted', 'inspection', 'offered', 'accepted', 'declined', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "valuation_guides" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "make_name" TEXT NOT NULL,
  "model_name" TEXT NOT NULL,
  "year_from" INTEGER NOT NULL,
  "year_to" INTEGER NOT NULL,
  "market_price" DECIMAL(14,2) NOT NULL,
  "currency" "CurrencyCode" NOT NULL DEFAULT 'JOD',
  "notes" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "valuation_guides_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "valuation_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "full_name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "make_name" TEXT NOT NULL,
  "model_name" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "mileage" INTEGER NOT NULL DEFAULT 0,
  "condition" "ValuationCondition" NOT NULL DEFAULT 'good',
  "notes" TEXT,
  "estimate_low" DECIMAL(14,2) NOT NULL,
  "estimate_mid" DECIMAL(14,2) NOT NULL,
  "estimate_high" DECIMAL(14,2) NOT NULL,
  "currency" "CurrencyCode" NOT NULL DEFAULT 'JOD',
  "trade_in_car_id" UUID,
  "status" "ValuationRequestStatus" NOT NULL DEFAULT 'new',
  "final_offer" DECIMAL(14,2),
  "admin_notes" TEXT,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "customer_id" UUID,
  "lead_id" UUID,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "valuation_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "valuation_guides_tenant_id_make_name_model_name_active_idx"
  ON "valuation_guides" ("tenant_id", "make_name", "model_name", "active");

CREATE INDEX IF NOT EXISTS "valuation_requests_tenant_id_status_created_at_idx"
  ON "valuation_requests" ("tenant_id", "status", "created_at");

DO $$ BEGIN
  ALTER TABLE "valuation_guides"
    ADD CONSTRAINT "valuation_guides_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "valuation_requests"
    ADD CONSTRAINT "valuation_requests_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "valuation_requests"
    ADD CONSTRAINT "valuation_requests_trade_in_car_id_fkey"
    FOREIGN KEY ("trade_in_car_id") REFERENCES "cars"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
