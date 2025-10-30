import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class ScheduleService {
    private prisma;
    constructor(prisma: PrismaService);
    getMySchedule(user: any): Promise<({
        homework: {
            created_at: Date;
            id: number;
            schedule_id: number;
            description: string;
            due_date: Date;
            attachment_url: string | null;
        }[];
        assignment: {
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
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
    })[]>;
    create(createScheduleDto: CreateScheduleDto): import("@prisma/client").Prisma.Prisma__ScheduleClient<{
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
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
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__ScheduleClient<({
        assignment: {
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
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
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateScheduleDto: UpdateScheduleDto): import("@prisma/client").Prisma.Prisma__ScheduleClient<{
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__ScheduleClient<{
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
