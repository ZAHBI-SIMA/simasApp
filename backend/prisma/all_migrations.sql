-- ============================================================
-- PRISMA MIGRATION TRACKING TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
  id                      VARCHAR(36) NOT NULL PRIMARY KEY,
  checksum                VARCHAR(64) NOT NULL,
  finished_at             TIMESTAMPTZ,
  migration_name          VARCHAR(255) NOT NULL,
  logs                    TEXT,
  rolled_back_at          TIMESTAMPTZ,
  started_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  applied_steps_count     INTEGER NOT NULL DEFAULT 0
);

-- ============================================================
-- Migration: 20260416104955_init
-- ============================================================
-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN_COMPAGNIE', 'GESTIONNAIRE_SINISTRES', 'GESTIONNAIRE_COMMERCIAL');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('DRAFT', 'PENDING_PAYMENT', 'NOT_ELIGIBLE', 'ACTIVE', 'SUSPENDED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('DECLARED', 'UNDER_REVIEW', 'MISSING_DOCUMENTS', 'VALIDATED', 'REJECTED', 'COMPENSATED');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('SMS', 'WHATSAPP', 'EMAIL');

-- CreateEnum
CREATE TYPE "ActivityClass" AS ENUM ('CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4');

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "accentColor" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formulas" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "guarantees" JSONB NOT NULL,
    "pricingGrid" JSONB NOT NULL,
    "option1Surcharge" DECIMAL(10,2),
    "option2Surcharges" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPrivate" BOOLEAN NOT NULL DEFAULT false,
    "privateToken" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "formulas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "cniNumber" TEXT NOT NULL,
    "cniFileUrl" TEXT NOT NULL,
    "activityType" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "mustChangePassword" BOOLEAN NOT NULL DEFAULT true,
    "notifSms" BOOLEAN NOT NULL DEFAULT true,
    "notifWhatsapp" BOOLEAN NOT NULL DEFAULT false,
    "notifEmail" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "formulaId" TEXT NOT NULL,
    "clientId" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'DRAFT',
    "subscriberName" TEXT NOT NULL,
    "subscriberPhone" TEXT NOT NULL,
    "insuredName" TEXT NOT NULL,
    "insuredPhone" TEXT NOT NULL,
    "insuredBirthDate" TIMESTAMP(3) NOT NULL,
    "insuredCniNumber" TEXT NOT NULL,
    "activityType" TEXT NOT NULL,
    "activityClass" "ActivityClass",
    "beneficiaryName" TEXT NOT NULL,
    "beneficiaryPhone" TEXT NOT NULL,
    "selectedOptions" JSONB,
    "isEligible" BOOLEAN,
    "eligibilityAge" INTEGER,
    "eligibilityReason" TEXT,
    "waveTransactionId" TEXT,
    "wavePhoneNumber" TEXT,
    "waveStatus" TEXT,
    "waveCallbackPayload" JSONB,
    "paymentAttempts" INTEGER NOT NULL DEFAULT 0,
    "lastPaymentAttemptAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "contractNumber" TEXT,
    "contractPdfUrl" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "formulaVersion" INTEGER NOT NULL,
    "premiumPaid" DECIMAL(10,2),
    "premiumFrequency" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claims" (
    "id" TEXT NOT NULL,
    "claimNumber" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "contractNumber" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "status" "ClaimStatus" NOT NULL DEFAULT 'DECLARED',
    "nature" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "incidentDate" TIMESTAMP(3) NOT NULL,
    "documents" JSONB NOT NULL,
    "assignedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claim_notes" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorRole" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "claim_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client_notifications" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "client_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "actorType" TEXT NOT NULL,
    "actorRole" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "formulas_privateToken_key" ON "formulas"("privateToken");

-- CreateIndex
CREATE INDEX "formulas_productId_idx" ON "formulas"("productId");

-- CreateIndex
CREATE INDEX "formulas_isActive_isPrivate_idx" ON "formulas"("isActive", "isPrivate");

-- CreateIndex
CREATE UNIQUE INDEX "clients_username_key" ON "clients"("username");

-- CreateIndex
CREATE UNIQUE INDEX "clients_phone_key" ON "clients"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "clients_cniNumber_key" ON "clients"("cniNumber");

-- CreateIndex
CREATE INDEX "clients_phone_idx" ON "clients"("phone");

-- CreateIndex
CREATE INDEX "clients_cniNumber_idx" ON "clients"("cniNumber");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_waveTransactionId_key" ON "subscriptions"("waveTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_contractNumber_key" ON "subscriptions"("contractNumber");

-- CreateIndex
CREATE INDEX "subscriptions_status_idx" ON "subscriptions"("status");

-- CreateIndex
CREATE INDEX "subscriptions_clientId_idx" ON "subscriptions"("clientId");

-- CreateIndex
CREATE INDEX "subscriptions_formulaId_idx" ON "subscriptions"("formulaId");

-- CreateIndex
CREATE INDEX "subscriptions_productId_idx" ON "subscriptions"("productId");

-- CreateIndex
CREATE INDEX "subscriptions_waveTransactionId_idx" ON "subscriptions"("waveTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "claims_claimNumber_key" ON "claims"("claimNumber");

-- CreateIndex
CREATE INDEX "claims_clientId_idx" ON "claims"("clientId");

-- CreateIndex
CREATE INDEX "claims_status_idx" ON "claims"("status");

-- CreateIndex
CREATE INDEX "claims_contractNumber_idx" ON "claims"("contractNumber");

-- CreateIndex
CREATE INDEX "claim_notes_claimId_idx" ON "claim_notes"("claimId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "admin_users_email_idx" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "client_notifications_clientId_idx" ON "client_notifications"("clientId");

-- CreateIndex
CREATE INDEX "audit_logs_actorId_idx" ON "audit_logs"("actorId");

-- CreateIndex
CREATE INDEX "audit_logs_resource_resourceId_idx" ON "audit_logs"("resource", "resourceId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "formulas" ADD CONSTRAINT "formulas_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_formulaId_fkey" FOREIGN KEY ("formulaId") REFERENCES "formulas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claim_notes" ADD CONSTRAINT "claim_notes_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "claims"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client_notifications" ADD CONSTRAINT "client_notifications_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ============================================================
-- Migration: 20260420134937_add_health_product_fields
-- ============================================================
-- AlterTable
ALTER TABLE "formulas" ADD COLUMN     "annualCapPerFamily" DECIMAL(12,2),
ADD COLUMN     "annualCapPerPerson" DECIMAL(12,2),
ADD COLUMN     "chronicConditions" JSONB,
ADD COLUMN     "coverageRate" INTEGER,
ADD COLUMN     "groupDiscounts" JSONB,
ADD COLUMN     "householdPricing" JSONB,
ADD COLUMN     "maxSubscriptionAge" INTEGER,
ADD COLUMN     "territoriality" TEXT,
ADD COLUMN     "waitingPeriods" JSONB;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'general';


-- ============================================================
-- Migration: 20260420_add_admin_notifications
-- ============================================================
-- CreateTable AdminNotification
CREATE TABLE "admin_notifications" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "admin_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_notifications_adminId_idx" ON "admin_notifications"("adminId");

-- CreateIndex
CREATE INDEX "admin_notifications_isRead_idx" ON "admin_notifications"("isRead");

-- CreateIndex
CREATE INDEX "admin_notifications_createdAt_idx" ON "admin_notifications"("createdAt");

-- AddForeignKey
ALTER TABLE "admin_notifications" ADD CONSTRAINT "admin_notifications_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "admin_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Add notifications column to AdminUser
ALTER TABLE "admin_users" ADD COLUMN "notifications" TEXT[];


-- ============================================================
-- Migration: 20260421092516_add_health_risk_assessment
-- ============================================================
/*
  Warnings:

  - You are about to drop the column `notifications` on the `admin_users` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "SubscriptionStatus" ADD VALUE 'PENDING_MEDICAL_REVIEW';

-- AlterTable
ALTER TABLE "admin_users" DROP COLUMN "notifications";

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN     "assessedRiskLevel" INTEGER,
ADD COLUMN     "assessedRiskReasons" JSONB,
ADD COLUMN     "declaredPathologies" TEXT[],
ADD COLUMN     "medicalReviewNote" TEXT,
ADD COLUMN     "medicalReviewedAt" TIMESTAMP(3),
ADD COLUMN     "medicalReviewedBy" TEXT;

-- CreateTable
CREATE TABLE "health_risk_pathologies" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "commentary" TEXT,
    "action" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_risk_pathologies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_risk_combinations" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "pathologyCodes" TEXT[],
    "level" INTEGER NOT NULL,
    "commentary" TEXT,
    "action" TEXT,
    "cimaRef" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_risk_combinations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "health_risk_pathologies_code_key" ON "health_risk_pathologies"("code");

-- CreateIndex
CREATE INDEX "health_risk_pathologies_level_idx" ON "health_risk_pathologies"("level");

-- CreateIndex
CREATE INDEX "health_risk_pathologies_category_idx" ON "health_risk_pathologies"("category");

-- CreateIndex
CREATE UNIQUE INDEX "health_risk_combinations_code_key" ON "health_risk_combinations"("code");

-- CreateIndex
CREATE INDEX "health_risk_combinations_level_idx" ON "health_risk_combinations"("level");


-- ============================================================
-- Migration: 20260425_add_gestionnaire_sante
-- ============================================================
-- AlterEnum: Ajout du rôle gestionnaire santé (portail RelaxSanté)
ALTER TYPE "AdminRole" ADD VALUE IF NOT EXISTS 'GESTIONNAIRE_SANTE';


-- ============================================================
-- Migration: 20260425_add_health_partner
-- ============================================================
-- CreateTable
CREATE TABLE "health_partners" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "contactName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_partners_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "health_partners_email_key" ON "health_partners"("email");

-- CreateIndex
CREATE INDEX "health_partners_email_idx" ON "health_partners"("email");


-- ============================================================
-- Migration: 20260427_add_partner_notifications
-- ============================================================
-- AddForeignKey for notifications relation to HealthPartner
ALTER TABLE "health_partners" ADD COLUMN IF NOT EXISTS "notifications" TEXT;

-- CreateTable partner_notifications
CREATE TABLE IF NOT EXISTS "partner_notifications" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "partner_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "partner_notifications_partnerId_idx" ON "partner_notifications"("partnerId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "partner_notifications_isRead_idx" ON "partner_notifications"("isRead");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "partner_notifications_createdAt_idx" ON "partner_notifications"("createdAt");

-- AddForeignKey (idempotent)
DO $$ BEGIN
  ALTER TABLE "partner_notifications" ADD CONSTRAINT "partner_notifications_partnerId_fkey"
    FOREIGN KEY ("partnerId") REFERENCES "health_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;


-- ============================================================
-- Migration: 20260429000000_add_product_banner_image
-- ============================================================
-- AlterTable: ajout de la colonne bannerImage sur les produits
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "bannerImage" TEXT;


-- ============================================================
-- Migration: 20260505000000_add_installment_schedule
-- ============================================================
-- ============================================================
-- Migration : paiement échelonné + échéancier de versements
-- ============================================================

-- Enum : statut d'une échéance
CREATE TYPE "InstallmentStatus" AS ENUM ('PENDING', 'PAID', 'OVERDUE');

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

-- Table échéancier
CREATE TABLE "installment_schedules" (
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

-- Index
CREATE INDEX "installment_schedules_subscriptionId_idx"
  ON "installment_schedules"("subscriptionId");

CREATE INDEX "installment_schedules_status_dueDate_idx"
  ON "installment_schedules"("status", "dueDate");


-- ============================================================
-- MARQUER LES MIGRATIONS COMME APPLIQUÉES
-- ============================================================
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260416104955_init', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260420134937_add_health_product_fields', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260420_add_admin_notifications', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260421092516_add_health_risk_assessment', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260425_add_gestionnaire_sante', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260425_add_health_partner', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260427_add_partner_notifications', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260429000000_add_product_banner_image', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, started_at, applied_steps_count)
VALUES (gen_random_uuid(), 'applied', NOW(), '20260505000000_add_installment_schedule', NULL, NOW(), 1)
ON CONFLICT (migration_name) DO NOTHING;
