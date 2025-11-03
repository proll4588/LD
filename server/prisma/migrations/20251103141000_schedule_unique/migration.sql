-- Make lesson_date time-less uniqueness viable by ensuring consistent writes in service
-- Add unique index for one lesson per day per assignment and lesson number
CREATE UNIQUE INDEX IF NOT EXISTS schedule_unique_day_assignment_lesson
ON schedule (assignment_id, lesson_number, lesson_date);
