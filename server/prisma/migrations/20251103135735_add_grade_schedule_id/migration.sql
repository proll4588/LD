-- DropForeignKey
ALTER TABLE "public"."class_periods" DROP CONSTRAINT "class_periods_class_id_fkey";

-- DropIndex
DROP INDEX "public"."schedule_unique_day_assignment_lesson";

-- AlterTable
ALTER TABLE "grades" ADD COLUMN     "schedule_id" INTEGER;

-- AddForeignKey
ALTER TABLE "class_periods" ADD CONSTRAINT "class_periods_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grades" ADD CONSTRAINT "grades_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "schedule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
