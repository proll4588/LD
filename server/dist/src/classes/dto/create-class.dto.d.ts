import { PeriodType } from '@prisma/client';
export declare class CreateClassDto {
    name: string;
    academic_year_id: number;
    main_teacher_id: number;
    max_lessons_per_day?: number;
    grading_mode?: PeriodType;
    periods?: ClassPeriodInput[];
}
export declare class ClassPeriodInput {
    period_type: PeriodType;
    index: number;
    start_date: string;
}
