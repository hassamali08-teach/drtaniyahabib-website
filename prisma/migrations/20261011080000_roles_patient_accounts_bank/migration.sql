-- Roles: the single ADMIN becomes OWNER, and DEV is added with the same
-- permissions. Existing admin rows carry over as owners automatically.
ALTER TYPE "Role" RENAME VALUE 'ADMIN' TO 'OWNER';
ALTER TYPE "Role" ADD VALUE 'DEV';

-- Patient accounts on the website.
ALTER TABLE "patients" ADD COLUMN "email" TEXT, ADD COLUMN "passwordHash" TEXT;
CREATE UNIQUE INDEX "patients_email_key" ON "patients"("email");

-- Booking intent and cancellation requests from the patient's account area.
ALTER TABLE "appointments"
  ADD COLUMN "intendedPaymentMethod" "PaymentMethod",
  ADD COLUMN "cancelRequested" BOOLEAN NOT NULL DEFAULT false;

-- Bank details shown to patients who choose to transfer.
ALTER TABLE "clinic_settings"
  ADD COLUMN "bankName" TEXT,
  ADD COLUMN "bankAccountName" TEXT,
  ADD COLUMN "bankAccountNumber" TEXT,
  ADD COLUMN "bankIban" TEXT,
  ADD COLUMN "bankInstructions" TEXT;
