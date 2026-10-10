-- Rename the unused ONLINE method to BANK_TRANSFER. Verified no rows use
-- ONLINE before writing this, so nothing needs remapping.
ALTER TYPE "PaymentMethod" RENAME VALUE 'ONLINE' TO 'BANK_TRANSFER';

-- Confirmation timestamp for payments that settle after they are recorded.
ALTER TABLE "payments" ADD COLUMN "confirmedAt" TIMESTAMP(3);

-- Every existing payment is cash or card taken at the counter, so it was
-- already settled when it was entered.
UPDATE "payments" SET "confirmedAt" = "createdAt" WHERE "confirmedAt" IS NULL;

-- Keep the tax configuration pointing at the renamed method.
UPDATE "clinic_settings"
SET "taxMethods" = array_replace("taxMethods", 'ONLINE', 'BANK_TRANSFER');
