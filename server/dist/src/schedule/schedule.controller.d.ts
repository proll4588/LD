import { ScheduleService } from './schedule.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { CreateScheduleTemplateDto } from './dto/create-schedule-template.dto';
import { UpdateScheduleTemplateDto } from './dto/update-schedule-template.dto';
export declare class ScheduleController {
    private readonly scheduleService;
    constructor(scheduleService: ScheduleService);
    getMySchedule(user: any, startDate?: string, endDate?: string): Promise<any[]>;
    create(createScheduleDto: CreateScheduleDto): Promise<{
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
    }>;
    ensure(createScheduleDto: CreateScheduleDto): Promise<{
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__ScheduleClient<({
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateScheduleDto: UpdateScheduleDto): import("@prisma/client").Prisma.Prisma__ScheduleClient<{
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__ScheduleClient<{
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getScheduleTemplate(classId: string): Promise<({
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
        } & {
            id: number;
            teacher_id: number;
            class_id: number;
            subject_id: number;
        };
    } & {
        id: number;
        assignment_id: number;
        lesson_number: number;
        room_number: string | null;
        class_id: number;
        day_of_week: number;
    })[]>;
    createScheduleTemplate(dto: CreateScheduleTemplateDto): Promise<{
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
        } & {
            id: number;
            teacher_id: number;
            class_id: number;
            subject_id: number;
        };
    } & {
        id: number;
        assignment_id: number;
        lesson_number: number;
        room_number: string | null;
        class_id: number;
        day_of_week: number;
    }>;
    updateScheduleTemplate(id: string, dto: UpdateScheduleTemplateDto): Promise<{
        assignment: {
            teacher: {
                id: number;
                login: string | null;
                activation_token: string | null;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string | null;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                email: string | null;
                phone_number: string | null;
                is_activated: boolean;
                activation_token_expires_at: Date | null;
                created_at: Date;
                updated_at: Date;
            };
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
        } & {
            id: number;
            teacher_id: number;
            class_id: number;
            subject_id: number;
        };
    } & {
        id: number;
        assignment_id: number;
        lesson_number: number;
        room_number: string | null;
        class_id: number;
        day_of_week: number;
    }>;
    deleteScheduleTemplate(id: string): Promise<{
        id: number;
        assignment_id: number;
        lesson_number: number;
        room_number: string | null;
        class_id: number;
        day_of_week: number;
    }>;
}
