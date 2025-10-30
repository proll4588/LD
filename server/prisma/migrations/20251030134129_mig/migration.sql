/*
  Warnings:

  - A unique constraint covering the columns `[student_id,schedule_id]` on the table `attendance` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "attendance_student_id_schedule_id_key" ON "attendance"("student_id", "schedule_id");
