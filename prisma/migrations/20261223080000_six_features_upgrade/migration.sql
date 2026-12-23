-- Phase: 6 features upgrade (non-destructive)
-- Adds package expiry, renewal flag, invoice number, password reset tokens, and external notification logs.

ALTER TABLE "member_profiles"
  ADD COLUMN IF NOT EXISTS "package_expires_at" TIMESTAMP(3);

ALTER TABLE "payment_transactions"
  ADD COLUMN IF NOT EXISTS "is_renewal" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "invoice_number" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "payment_transactions_invoice_number_key"
  ON "payment_transactions"("invoice_number");

CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
  "id" SERIAL NOT NULL,
  "user_id" INTEGER NOT NULL,
  "token_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "used_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "password_reset_tokens_token_hash_key"
  ON "password_reset_tokens"("token_hash");

CREATE INDEX IF NOT EXISTS "password_reset_tokens_user_id_expires_at_idx"
  ON "password_reset_tokens"("user_id", "expires_at");

CREATE TABLE IF NOT EXISTS "external_notification_logs" (
  "id" SERIAL NOT NULL,
  "user_id" INTEGER,
  "channel" TEXT NOT NULL,
  "recipient" TEXT NOT NULL,
  "event_type" TEXT NOT NULL,
  "subject" TEXT,
  "message" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "error_detail" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "external_notification_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "external_notification_logs_event_type_created_at_idx"
  ON "external_notification_logs"("event_type", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'password_reset_tokens_user_id_fkey'
  ) THEN
    ALTER TABLE "password_reset_tokens"
      ADD CONSTRAINT "password_reset_tokens_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'external_notification_logs_user_id_fkey'
  ) THEN
    ALTER TABLE "external_notification_logs"
      ADD CONSTRAINT "external_notification_logs_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
