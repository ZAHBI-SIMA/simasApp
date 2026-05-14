-- ============================================================
-- Migration : paiement échelonné + échéancier de versements
-- ============================================================

-- Enum : statut d'une échéance (idempotent)
DO $$ BEGIN
  CREATE TYPE "InstallmentStatus" AS ENUM ('PENDING', 'PAID', 'OVERDUE');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Colonnes ajoutées à subscriptions
ALTER TABLE "subscriptions"
  ADD COLUMN IF NOT EXISTS "paymentMode"        TEXT,
  ADD COLUMN IF NOT EXISTS "effectivePremium"   DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "upfrontPercent"     INTEGER,
  ADD COLUMN IF NOT EXISTS "upfrontAmount"      DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "installmentCount"   INTEGER,
  ADD COLUMN IF NOT EXISTS "monthlyInstallment" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "installmentLastDate" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "signatureData"      TEXT;

-- Renommer premiumFrequency si nécessaire (était 'monthly'|'annual', devient 'once'|'installment')
-- Pas de renommage : simple mise à jour des valeurs lors de la souscription.

-- Table échéancier (idempotent)
CREATE TABLE IF NOT EXISTS "installment_schedules" (
  "id"               TEXT         NOT NULL,
  "subscriptionId"   TEXT         NOT NULL,
  "monthNumber"      INTEGER      NOT NULL,
  "dueDate"          TIMESTAMP(3) NOT NULL,
  "amount"           INTEGER      NOT NULL,
  "status"           "InstallmentStatus" NOT NULL DEFAULT 'PENDING',
  "paidAt"           TIMESTAMP(3),
  "reminderSentAt"   TIMESTAMP(3),
  "suspensionSentAt" TIMESTAMP(3),
  "createdAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"        TIMESTAMP(3) NOT NULL,

  CONSTRAINT "installment_schedules_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "installment_schedules_subscriptionId_fkey"
    FOREIGN KEY ("subscriptionId")
    REFERENCES "subscriptions"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- Index (idempotent)
CREATE INDEX IF NOT EXISTS "installment_schedules_subscriptionId_idx"
  ON "installment_schedules"("subscriptionId");

CREATE INDEX IF NOT EXISTS "installment_schedules_status_dueDate_idx"
  ON "installment_schedules"("status", "dueDate");
