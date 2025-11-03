import { HomeworkService } from './homework.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
export declare class HomeworkController {
    private readonly homeworkService;
    constructor(homeworkService: HomeworkService);
    create(createHomeworkDto: CreateHomeworkDto, user: any): Promise<{
        schedule: {
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__HomeworkClient<({
        schedule: {
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAllForSchedule(scheduleId: string): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    })[]>;
    update(id: string, updateHomeworkDto: UpdateHomeworkDto, user: any): Promise<{
        schedule: {
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
                };
                subject: {
                    id: number;
                    name: string;
                };
                teacher: {
                    login: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    email: string;
                    phone_number: string | null;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    created_at: Date;
                    updated_at: Date;
                    id: number;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    }>;
    remove(id: string, user: any): Promise<{
        created_at: Date;
        id: number;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    }>;
}
