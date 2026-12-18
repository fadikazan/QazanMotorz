-- AlterTable
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "request_type" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "leads_tenant_id_request_type_stage_idx" ON "leads"("tenant_id", "request_type", "stage");
