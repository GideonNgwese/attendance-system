-- Extend Role enum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'STAFF';

-- Plan enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Plan') THEN
    CREATE TYPE "Plan" AS ENUM ('FREE', 'PRO', 'ENTERPRISE');
  END IF;
END$$;

-- Organization table
CREATE TABLE IF NOT EXISTS "Organization" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "plan" "Plan" NOT NULL DEFAULT 'FREE',
  "maxStudents" INTEGER NOT NULL DEFAULT 1000,
  "maxStaff" INTEGER NOT NULL DEFAULT 50,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add organizationId to User
ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT NULL,
  ADD CONSTRAINT "User_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add organizationId to Student
ALTER TABLE "Student"
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT,
  ADD CONSTRAINT "Student_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Student_organizationId_idx" ON "Student"("organizationId");

-- Add organizationId to AttendanceSession
ALTER TABLE "AttendanceSession"
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT,
  ADD CONSTRAINT "AttendanceSession_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- uniqueness per org + date
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'AttendanceSession_date_key') THEN
    ALTER TABLE "AttendanceSession" DROP CONSTRAINT "AttendanceSession_date_key";
  END IF;
END$$;

CREATE UNIQUE INDEX IF NOT EXISTS "AttendanceSession_org_date_key" ON "AttendanceSession"("organizationId","date");

-- Add organizationId to AttendanceRecord
ALTER TABLE "AttendanceRecord"
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT,
  ADD CONSTRAINT "AttendanceRecord_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "AttendanceRecord_organizationId_idx" ON "AttendanceRecord"("organizationId");

-- AuditLog
CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "metadata" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "AuditLog_org_createdAt_idx" ON "AuditLog"("organizationId","createdAt");

-- Notification
CREATE TABLE IF NOT EXISTS "Notification" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "read" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Notification_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Notification_user_read_createdAt_idx" ON "Notification"("userId","read","createdAt");

