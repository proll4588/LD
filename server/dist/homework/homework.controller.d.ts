import { HomeworkService } from './homework.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
export declare class HomeworkController {
    private readonly homeworkService;
    constructor(homeworkService: HomeworkService);
    create(createHomeworkDto: CreateHomeworkDto, user: any): Promise<{
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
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
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__HomeworkClient<({
        schedule: {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAllForSchedule(scheduleId: string): import("@prisma/client").Prisma.PrismaPromise<{
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
    }[]>;
    update(id: string, updateHomeworkDto: UpdateHomeworkDto, user: any): Promise<{
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
    }>;
    remove(id: string, user: any): Promise<{
        description: string;
        due_date: Date;
        attachment_url: string | null;
        created_at: Date;
        id: number;
        schedule_id: number;
    }>;
}
