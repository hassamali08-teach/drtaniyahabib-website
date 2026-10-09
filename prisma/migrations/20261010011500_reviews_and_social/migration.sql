-- CreateEnum
CREATE TYPE "ReviewSource" AS ENUM ('GOOGLE', 'MANUAL');
-- AlterTable
ALTER TABLE "clinic_settings" ADD COLUMN     "googlePlaceId" TEXT,
ADD COLUMN     "googleReviewUrl" TEXT,
ADD COLUMN     "instagramHandle" TEXT,
ADD COLUMN     "reviewsSectionActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "snapchatHandle" TEXT;
-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "source" "ReviewSource" NOT NULL DEFAULT 'MANUAL',
    "authorName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "externalId" TEXT,
    "authorPhotoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);
-- CreateIndex
CREATE UNIQUE INDEX "reviews_externalId_key" ON "reviews"("externalId");
-- CreateIndex
CREATE INDEX "reviews_published_sortOrder_idx" ON "reviews"("published", "sortOrder");
