-- Safe re-apply due_date replacement (idempotent)

-- Drop legacy column if exists
ALTER TABLE "homework" DROP COLUMN IF EXISTS "due_date";

-- Add new column if not exists
ALTER TABLE "homework" ADD COLUMN IF NOT EXISTS "next_lesson_schedule_id" INTEGER;

-- Add foreign key if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'homework_next_lesson_schedule_id_fkey'
    ) THEN
        ALTER TABLE "homework" 
        ADD CONSTRAINT "homework_next_lesson_schedule_id_fkey" 
        FOREIGN KEY ("next_lesson_schedule_id") 
        REFERENCES "schedule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
