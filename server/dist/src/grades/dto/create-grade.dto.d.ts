import { GradeType } from '@prisma/client';
export declare class CreateGradeDto {
    student_id: number;
    subject_id: number;
    teacher_id: number;
    grade: string;
    grade_type: GradeType;
    date: string;
    comment?: string;
    schedule_id?: number;
}
