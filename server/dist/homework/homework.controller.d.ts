import { HomeworkService } from './homework.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
export declare class HomeworkController {
    private readonly homeworkService;
    constructor(homeworkService: HomeworkService);
    create(createHomeworkDto: CreateHomeworkDto, user: any): Promise<{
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
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAllForSchedule(scheduleId: string): import("@prisma/client").Prisma.PrismaPromise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }[]>;
    update(id: string, updateHomeworkDto: UpdateHomeworkDto, user: any): Promise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }>;
    remove(id: string, user: any): Promise<{
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    }>;
}
