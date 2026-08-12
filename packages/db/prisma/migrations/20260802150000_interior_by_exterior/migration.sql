-- AlterTable
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "interior_by_exterior" JSONB NOT NULL DEFAULT '{}';
