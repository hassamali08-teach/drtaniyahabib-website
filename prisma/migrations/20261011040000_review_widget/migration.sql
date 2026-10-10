-- AlterTable
ALTER TABLE "clinic_settings" ADD COLUMN     "reviewWidgetActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "reviewWidgetEmbed" TEXT;
