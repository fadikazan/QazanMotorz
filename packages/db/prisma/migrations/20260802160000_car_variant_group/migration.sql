-- AlterTable
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "variant_group_id" UUID;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "cars_tenant_id_variant_group_id_idx" ON "cars"("tenant_id", "variant_group_id");
