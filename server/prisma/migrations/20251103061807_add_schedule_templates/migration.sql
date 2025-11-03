-- CreateTable
CREATE TABLE "schedule_templates" (
    "id" SERIAL NOT NULL,
    "class_id" INTEGER NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "lesson_number" INTEGER NOT NULL,
    "assignment_id" INTEGER NOT NULL,
    "room_number" TEXT,

    CONSTRAINT "schedule_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "schedule_templates_class_id_day_of_week_lesson_number_key" ON "schedule_templates"("class_id", "day_of_week", "lesson_number");

-- AddForeignKey
ALTER TABLE "schedule_templates" ADD CONSTRAINT "schedule_templates_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedule_templates" ADD CONSTRAINT "schedule_templates_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "teacher_subject_assignment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
