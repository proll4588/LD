import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { AttendanceUpdateDto } from './dto/update-lesson-attendance.dto';
import { ClassesService } from '../classes/classes.service';
export declare class AttendanceService {
    private prisma;
    private classesService;
    constructor(prisma: PrismaService, classesService: ClassesService);
    create(createAttendanceDto: CreateAttendanceDto): import("@prisma/client").Prisma.Prisma__AttendanceClient<{
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        student: {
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
        schedule: {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__AttendanceClient<({
        student: {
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
        schedule: {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateAttendanceDto: UpdateAttendanceDto): import("@prisma/client").Prisma.Prisma__AttendanceClient<{
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__AttendanceClient<{
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAttendanceForLesson(scheduleId: number): Promise<({
        student: {
            id: number;
            first_name: string;
            last_name: string;
            middle_name: string | null;
        };
    } & {
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    })[]>;
    updateLessonAttendance(scheduleId: number, updates: AttendanceUpdateDto[]): Promise<any[]>;
}
