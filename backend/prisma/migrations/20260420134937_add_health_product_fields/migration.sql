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
