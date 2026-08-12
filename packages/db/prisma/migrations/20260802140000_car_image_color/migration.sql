-- AlterTable
ALTER TABLE "car_images" ADD COLUMN IF NOT EXISTS "color_name" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "car_images_car_id_color_name_idx" ON "car_images"("car_id", "color_name");
