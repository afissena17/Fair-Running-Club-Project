-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('Coach', 'Member');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('Pending', 'Active', 'Inactive', 'Rejected');

-- CreateEnum
CREATE TYPE "MemberCategory" AS ENUM ('Atlet', 'Runners');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('Pending', 'Approved', 'Rejected');

-- CreateEnum
CREATE TYPE "SportwatchProvider" AS ENUM ('Garmin', 'COROS');

-- CreateEnum
CREATE TYPE "ConnectionStatus" AS ENUM ('Connected', 'Disconnected', 'Error');

-- CreateEnum
CREATE TYPE "ActivitySource" AS ENUM ('Garmin', 'COROS', 'Manual');

-- CreateEnum
CREATE TYPE "ReviewFlag" AS ENUM ('Imported', 'Flagged', 'ManualApproved');

-- CreateEnum
CREATE TYPE "ManualReportStatus" AS ENUM ('Pending', 'Approved', 'Rejected');

-- CreateEnum
CREATE TYPE "ProgramStatus" AS ENUM ('Draft', 'Active', 'Archived');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('Active', 'Paused', 'Completed', 'Cancelled');

-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('Scheduled', 'Completed', 'Missed', 'Skipped');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'Member',
    "account_status" "AccountStatus" NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_profiles" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "category" "MemberCategory" NOT NULL DEFAULT 'Runners',
    "phone" TEXT,
    "birth_date" DATE,
    "gender" TEXT,
    "address" TEXT,
    "profile_photo" TEXT,
    "category_assigned_by" INTEGER,
    "category_assigned_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "member_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registrations" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'Pending',
    "reviewed_by" INTEGER,
    "reviewed_at" TIMESTAMP(3),
    "rejection_reason" TEXT,

    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sportwatch_connections" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "provider" "SportwatchProvider" NOT NULL,
    "provider_user_id" TEXT,
    "access_token_encrypted" TEXT,
    "refresh_token_encrypted" TEXT,
    "token_expiry" TIMESTAMP(3),
    "status" "ConnectionStatus" NOT NULL DEFAULT 'Disconnected',
    "last_sync_at" TIMESTAMP(3),
    "last_error" TEXT,
    "is_simulation" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sportwatch_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activities" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "connection_id" INTEGER,
    "source_report_id" INTEGER,
    "source" "ActivitySource" NOT NULL,
    "external_activity_id" TEXT,
    "activity_date" TIMESTAMP(3) NOT NULL,
    "activity_type" TEXT NOT NULL,
    "distance" DECIMAL(8,2),
    "duration" INTEGER,
    "moving_time" INTEGER,
    "average_pace" DECIMAL(6,2),
    "average_heart_rate" INTEGER,
    "cadence" INTEGER,
    "elevation_gain" DECIMAL(8,2),
    "calories" INTEGER,
    "review_flag" "ReviewFlag" NOT NULL DEFAULT 'Imported',
    "flag_reason" TEXT,
    "flagged_by" INTEGER,
    "flagged_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manual_training_reports" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "activity_date" TIMESTAMP(3) NOT NULL,
    "activity_type" TEXT NOT NULL,
    "distance" DECIMAL(8,2),
    "duration" INTEGER,
    "moving_time" INTEGER,
    "average_pace" DECIMAL(6,2),
    "average_heart_rate" INTEGER,
    "cadence" INTEGER,
    "elevation_gain" DECIMAL(8,2),
    "calories" INTEGER,
    "status" "ManualReportStatus" NOT NULL DEFAULT 'Pending',
    "duplicate_warning_json" JSONB,
    "reviewed_by" INTEGER,
    "reviewed_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "manual_training_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_evidence" (
    "id" SERIAL NOT NULL,
    "report_id" INTEGER NOT NULL,
    "storage_key" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_templates" (
    "id" SERIAL NOT NULL,
    "coach_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "template_sessions" (
    "id" SERIAL NOT NULL,
    "template_id" INTEGER NOT NULL,
    "day_number" INTEGER NOT NULL,
    "workout_type" TEXT NOT NULL,
    "description" TEXT,
    "target_distance" DECIMAL(8,2),
    "target_duration" INTEGER,
    "target_pace" DECIMAL(6,2),

    CONSTRAINT "template_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_programs" (
    "id" SERIAL NOT NULL,
    "coach_id" INTEGER NOT NULL,
    "template_id" INTEGER,
    "name" TEXT NOT NULL,
    "goal" TEXT,
    "description" TEXT,
    "status" "ProgramStatus" NOT NULL DEFAULT 'Draft',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "training_programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_sessions" (
    "id" SERIAL NOT NULL,
    "program_id" INTEGER NOT NULL,
    "day_number" INTEGER NOT NULL,
    "workout_type" TEXT NOT NULL,
    "description" TEXT,
    "target_distance" DECIMAL(8,2),
    "target_duration" INTEGER,
    "target_pace" DECIMAL(6,2),
    "notes" TEXT,

    CONSTRAINT "training_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_assignments" (
    "id" SERIAL NOT NULL,
    "program_id" INTEGER NOT NULL,
    "member_id" INTEGER NOT NULL,
    "assigned_by" INTEGER NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "paused_at" TIMESTAMP(3),
    "status" "AssignmentStatus" NOT NULL DEFAULT 'Active',
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "program_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_schedules" (
    "id" SERIAL NOT NULL,
    "assignment_id" INTEGER NOT NULL,
    "session_id" INTEGER NOT NULL,
    "scheduled_date" DATE NOT NULL,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'Scheduled',
    "completion_activity_id" INTEGER,
    "notes" TEXT,

    CONSTRAINT "training_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_evaluations" (
    "id" SERIAL NOT NULL,
    "member_id" INTEGER NOT NULL,
    "coach_id" INTEGER NOT NULL,
    "program_id" INTEGER,
    "evaluation_date" DATE NOT NULL,
    "summary" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "program_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "related_entity_type" TEXT,
    "related_entity_id" INTEGER,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "member_profiles_user_id_key" ON "member_profiles"("user_id");

-- CreateIndex
CREATE INDEX "registrations_status_idx" ON "registrations"("status");

-- CreateIndex
CREATE INDEX "sportwatch_connections_user_id_provider_idx" ON "sportwatch_connections"("user_id", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "activities_source_report_id_key" ON "activities"("source_report_id");

-- CreateIndex
CREATE INDEX "activities_user_id_activity_date_idx" ON "activities"("user_id", "activity_date");

-- CreateIndex
CREATE UNIQUE INDEX "activities_connection_id_external_activity_id_key" ON "activities"("connection_id", "external_activity_id");

-- CreateIndex
CREATE INDEX "manual_training_reports_user_id_status_idx" ON "manual_training_reports"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "activity_evidence_storage_key_key" ON "activity_evidence"("storage_key");

-- CreateIndex
CREATE INDEX "program_assignments_member_id_status_idx" ON "program_assignments"("member_id", "status");

-- CreateIndex
CREATE INDEX "training_schedules_assignment_id_scheduled_date_idx" ON "training_schedules"("assignment_id", "scheduled_date");

-- CreateIndex
CREATE INDEX "program_evaluations_member_id_evaluation_date_idx" ON "program_evaluations"("member_id", "evaluation_date");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_created_at_idx" ON "notifications"("user_id", "is_read", "created_at");

-- AddForeignKey
ALTER TABLE "member_profiles" ADD CONSTRAINT "member_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_profiles" ADD CONSTRAINT "member_profiles_category_assigned_by_fkey" FOREIGN KEY ("category_assigned_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sportwatch_connections" ADD CONSTRAINT "sportwatch_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_connection_id_fkey" FOREIGN KEY ("connection_id") REFERENCES "sportwatch_connections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_source_report_id_fkey" FOREIGN KEY ("source_report_id") REFERENCES "manual_training_reports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_flagged_by_fkey" FOREIGN KEY ("flagged_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manual_training_reports" ADD CONSTRAINT "manual_training_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manual_training_reports" ADD CONSTRAINT "manual_training_reports_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_evidence" ADD CONSTRAINT "activity_evidence_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "manual_training_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_templates" ADD CONSTRAINT "program_templates_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "template_sessions" ADD CONSTRAINT "template_sessions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "program_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_programs" ADD CONSTRAINT "training_programs_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_programs" ADD CONSTRAINT "training_programs_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "program_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_sessions" ADD CONSTRAINT "training_sessions_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "training_programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_assignments" ADD CONSTRAINT "program_assignments_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "training_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_assignments" ADD CONSTRAINT "program_assignments_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_assignments" ADD CONSTRAINT "program_assignments_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_schedules" ADD CONSTRAINT "training_schedules_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "program_assignments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_schedules" ADD CONSTRAINT "training_schedules_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "training_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_schedules" ADD CONSTRAINT "training_schedules_completion_activity_id_fkey" FOREIGN KEY ("completion_activity_id") REFERENCES "activities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_evaluations" ADD CONSTRAINT "program_evaluations_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_evaluations" ADD CONSTRAINT "program_evaluations_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_evaluations" ADD CONSTRAINT "program_evaluations_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "training_programs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
