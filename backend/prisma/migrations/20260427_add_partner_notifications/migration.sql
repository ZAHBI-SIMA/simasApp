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
