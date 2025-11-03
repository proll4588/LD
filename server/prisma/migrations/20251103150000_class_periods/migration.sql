-- CreateEnum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PeriodType') THEN
        CREATE TYPE "PeriodType" AS ENUM ('quarter', 'semester');
    END IF;
END $$;

-- AlterTable: classes
ALTER TABLE "classes"
ADD COLUMN IF NOT EXISTS "grading_mode" "PeriodType";

-- CreateTable: class_periods
CREATE TABLE IF NOT EXISTS "class_periods" (
    "id" SERIAL PRIMARY KEY,
    "class_id" INTEGER NOT NULL,
    "period_type" "PeriodType" NOT NULL,
    "index" INTEGER NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "class_periods_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Unique constraint for period per class
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'class_periods_class_id_period_type_index_key'
    ) THEN
        ALTER TABLE "class_periods" ADD CONSTRAINT "class_periods_class_id_period_type_index_key" UNIQUE ("class_id", "period_type", "index");
    END IF;
END $$;
