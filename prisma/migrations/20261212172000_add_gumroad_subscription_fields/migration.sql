-- AlterTable
ALTER TABLE "plans" ADD COLUMN     "billing_interval" TEXT NOT NULL DEFAULT 'monthly',
ADD COLUMN     "checkout_url" TEXT,
ADD COLUMN     "display_name" TEXT,
ADD COLUMN     "is_public" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "provider_product_id" TEXT,
ADD COLUMN     "provider_recurrence" TEXT;

-- AlterTable
ALTER TABLE "subscription_history" ADD COLUMN     "currency" TEXT DEFAULT 'USD',
ADD COLUMN     "provider" TEXT DEFAULT 'manual',
ADD COLUMN     "provider_event_id" TEXT,
ADD COLUMN     "raw_payload" JSONB;

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN     "cancelled_at" TIMESTAMP(3),
ADD COLUMN     "manage_url" TEXT,
ADD COLUMN     "provider" TEXT NOT NULL DEFAULT 'manual',
ADD COLUMN     "provider_email" TEXT,
ADD COLUMN     "provider_subscription_id" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'active';

-- CreateIndex
CREATE UNIQUE INDEX "subscription_history_provider_event_id_key" ON "subscription_history"("provider_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_provider_subscription_id_key" ON "subscriptions"("provider_subscription_id");

