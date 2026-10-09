-- AlterTable
ALTER TABLE "clinic_settings" ADD COLUMN     "receiptName" TEXT,
ADD COLUMN     "taxLabel" TEXT NOT NULL DEFAULT 'Sales tax',
ADD COLUMN     "taxMethods" TEXT[] DEFAULT ARRAY['CARD', 'ONLINE']::TEXT[],
ADD COLUMN     "taxNumber" TEXT,
ADD COLUMN     "taxRateBps" INTEGER NOT NULL DEFAULT 1500;
-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "baseAmount" INTEGER,
ADD COLUMN     "receiptNo" SERIAL NOT NULL,
ADD COLUMN     "taxAmount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "taxRateBps" INTEGER NOT NULL DEFAULT 0;
-- CreateIndex
CREATE UNIQUE INDEX "payments_receiptNo_key" ON "payments"("receiptNo");
