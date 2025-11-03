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
    create(createGradeDto: CreateGradeDto): Promise<{
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    }>;
    getGradebook(classId: number, startDate?: string, endDate?: string, subjectId?: number, teacherId?: number): Promise<{
        students: {
            id: number;
            created_at: Date;
            role: import("@prisma/client").$Enums.Role;
            login: string | null;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token: string | null;
            activation_token_expires_at: Date | null;
            updated_at: Date;
        }[];
        columns: {
            scheduleId: number;
            date: Date;
            dateKey: string;
            lesson_number: number;
            subject_id: number;
            subject_name?: string;
        }[];
        grid: Record<number, Record<string, string>>;
        comments: Record<number, Record<string, string>>;
        averages: Record<number, number>;
    }>;
    getPeriods(classId: number): Promise<{
        quarters: {
            id: string;
            name: string;
            startDate: string;
            endDate: string;
        }[];
        semesters: {
            id: string;
            name: string;
            startDate: string;
            endDate: string;
        }[];
        year: {
            id: string;
            name: string;
            startDate: string;
            endDate: string;
        };
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        student: {
            id: number;
            created_at: Date;
            role: import("@prisma/client").$Enums.Role;
            login: string | null;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token: string | null;
            activation_token_expires_at: Date | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        teacher: {
            id: number;
            created_at: Date;
            role: import("@prisma/client").$Enums.Role;
            login: string | null;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token: string | null;
            activation_token_expires_at: Date | null;
            updated_at: Date;
        };
    } & {
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<({
        student: {
            id: number;
            created_at: Date;
            role: import("@prisma/client").$Enums.Role;
            login: string | null;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token: string | null;
            activation_token_expires_at: Date | null;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
        teacher: {
            id: number;
            created_at: Date;
            role: import("@prisma/client").$Enums.Role;
            login: string | null;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token: string | null;
            activation_token_expires_at: Date | null;
            updated_at: Date;
        };
    } & {
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateGradeDto: UpdateGradeDto): Promise<{
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    }>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<{
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getStudentGradebook(studentId: number, startDate?: string, endDate?: string): Promise<{
        subjects: never[];
        columns: never[];
        grid: {};
        averages: {};
        comments?: undefined;
    } | {
        subjects: {
            id: number;
            name: string;
        }[];
        columns: {
            date: string;
            displayDate: string;
        }[];
        grid: Record<number, Record<string, string>>;
        comments: Record<number, Record<string, string>>;
        averages: Record<number, number>;
    }>;
    createOrUpdateHomeworkGrade(homeworkSubmissionId: number, teacherId: number, gradeValue: string, comment?: string): Promise<{
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        schedule_id: number | null;
    }>;
}
