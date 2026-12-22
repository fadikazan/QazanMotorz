-- AlterTable
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "is_partner" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "showroom_service" TEXT;
