DO $$ BEGIN
  CREATE TYPE "InterestLevel" AS ENUM ('unknown', 'cold', 'warm', 'hot');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "interest_level" "InterestLevel" NOT NULL DEFAULT 'unknown';
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "interest_note" TEXT;

CREATE INDEX IF NOT EXISTS "leads_tenant_id_source_next_followup_at_idx"
  ON "leads" ("tenant_id", "source", "next_followup_at");
