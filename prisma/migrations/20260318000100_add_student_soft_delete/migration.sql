-- Add soft-delete flag to Student
ALTER TABLE "Student"
ADD COLUMN IF NOT EXISTS "isDeleted" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS "Student_isDeleted_idx" ON "Student"("isDeleted");

