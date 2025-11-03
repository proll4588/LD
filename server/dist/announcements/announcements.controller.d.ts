import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
export declare class AnnouncementsController {
    private readonly announcementsService;
    constructor(announcementsService: AnnouncementsService);
    create(createAnnouncementDto: CreateAnnouncementDto, req: any): import("@prisma/client").Prisma.Prisma__AnnouncementClient<{
        created_at: Date;
        id: number;
        content: string;
        author_id: number;
        title: string;
        target_class_id: number | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        author: {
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
        target_class: {
            id: number;
            name: string;
            academic_year_id: number;
            main_teacher_id: number;
            max_lessons_per_day: number;
            grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        } | null;
    } & {
        created_at: Date;
        id: number;
        content: string;
        author_id: number;
        title: string;
        target_class_id: number | null;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__AnnouncementClient<({
        author: {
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
        target_class: {
            id: number;
            name: string;
            academic_year_id: number;
            main_teacher_id: number;
            max_lessons_per_day: number;
            grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        } | null;
    } & {
        created_at: Date;
        id: number;
        content: string;
        author_id: number;
        title: string;
        target_class_id: number | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateAnnouncementDto: UpdateAnnouncementDto): import("@prisma/client").Prisma.Prisma__AnnouncementClient<{
        created_at: Date;
        id: number;
        content: string;
        author_id: number;
        title: string;
        target_class_id: number | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__AnnouncementClient<{
        created_at: Date;
        id: number;
        content: string;
        author_id: number;
        title: string;
        target_class_id: number | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
