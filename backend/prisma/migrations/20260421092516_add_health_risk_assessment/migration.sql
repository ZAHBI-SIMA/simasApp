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
