-- AlterTable
ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "available_colors" TEXT[] DEFAULT ARRAY[]::TEXT[];
