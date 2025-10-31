import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class HomeworkService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createHomeworkDto: CreateHomeworkDto, userId: number): Promise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__HomeworkClient<({
        schedule: {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateHomeworkDto: UpdateHomeworkDto, userId: number): Promise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }>;
    remove(id: number, userId: number): Promise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }>;
    findAllForSchedule(scheduleId: number): import("@prisma/client").Prisma.PrismaPromise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }[]>;
}
