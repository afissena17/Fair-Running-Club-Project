-- AlterEnum: Rename Runners -> PrivateRunners and add Casis safely (non-destructive)
ALTER TYPE "MemberCategory" RENAME VALUE 'Runners' TO 'PrivateRunners';
ALTER TYPE "MemberCategory" ADD VALUE 'Casis';

-- CreateEnum
CREATE TYPE "PackageBillingType" AS ENUM ('Monthly', 'UntilTest');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('Pending', 'Paid', 'Failed', 'Expired', 'Cancelled');

-- CreateTable
CREATE TABLE "membership_packages" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "category" "MemberCategory" NOT NULL,
    "name" TEXT NOT NULL,
    "price_idr" INTEGER NOT NULL,
    "billing_type" "PackageBillingType" NOT NULL,
    "training_mode" TEXT NOT NULL,
    "frequency_note" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_transactions" (
    "id" SERIAL NOT NULL,
    "order_id" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "registration_id" INTEGER,
    "package_id" INTEGER NOT NULL,
    "gross_amount" INTEGER NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'Pending',
    "provider" TEXT NOT NULL DEFAULT 'Midtrans',
    "is_simulation" BOOLEAN NOT NULL DEFAULT true,
    "snap_token" TEXT,
    "snap_redirect_url" TEXT,
    "payment_type" TEXT,
    "transaction_id" TEXT,
    "midtrans_status" TEXT,
    "paid_at" TIMESTAMP(3),
    "raw_payload_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_transactions_pkey" PRIMARY KEY ("id")
);

-- AlterTable member_profiles
ALTER TABLE "member_profiles" ALTER COLUMN "category" SET DEFAULT 'PrivateRunners';
ALTER TABLE "member_profiles" ADD COLUMN "package_id" INTEGER;

-- AlterTable registrations
ALTER TABLE "registrations" ADD COLUMN "requested_category" "MemberCategory" NOT NULL DEFAULT 'Atlet';
ALTER TABLE "registrations" ADD COLUMN "package_id" INTEGER;

-- Drop old index if exists and create new indexes
DROP INDEX IF EXISTS "registrations_status_idx";
CREATE UNIQUE INDEX "membership_packages_code_key" ON "membership_packages"("code");
CREATE INDEX "membership_packages_category_is_active_idx" ON "membership_packages"("category", "is_active");
CREATE UNIQUE INDEX "payment_transactions_order_id_key" ON "payment_transactions"("order_id");
CREATE INDEX "payment_transactions_user_id_status_idx" ON "payment_transactions"("user_id", "status");
CREATE INDEX "payment_transactions_status_created_at_idx" ON "payment_transactions"("status", "created_at");
CREATE INDEX "registrations_status_requested_category_idx" ON "registrations"("status", "requested_category");

-- AddForeignKey
ALTER TABLE "member_profiles" ADD CONSTRAINT "member_profiles_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "membership_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "membership_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_registration_id_fkey" FOREIGN KEY ("registration_id") REFERENCES "registrations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "membership_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
