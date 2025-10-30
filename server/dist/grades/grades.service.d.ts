import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { PrismaService } from '../prisma/prisma.service';
import { HomeworkSubmissionsService } from '../homework-submissions/homework-submissions.service';
import { HomeworkService } from '../homework/homework.service';
export declare class GradesService {
    private prisma;
    private homeworkSubmissionsService;
    private homeworkService;
    constructor(prisma: PrismaService, homeworkSubmissionsService: HomeworkSubmissionsService, homeworkService: HomeworkService);
    create(createGradeDto: CreateGradeDto): import("@prisma/client").Prisma.Prisma__GradeClient<{
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        teacher: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        student: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
    } & {
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<({
        teacher: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        student: {
            created_at: Date;
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            updated_at: Date;
        };
    } & {
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateGradeDto: UpdateGradeDto): import("@prisma/client").Prisma.Prisma__GradeClient<{
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<{
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    createOrUpdateHomeworkGrade(homeworkSubmissionId: number, teacherId: number, gradeValue: string, comment?: string): Promise<{
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        student_id: number;
    }>;
}
