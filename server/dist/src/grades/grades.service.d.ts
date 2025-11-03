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
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        schedule_id: number | null;
    }>;
    getGradebook(classId: number, startDate?: string, endDate?: string, subjectId?: number, teacherId?: number): Promise<{
        students: {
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
    } & {
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        schedule_id: number | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<({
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
        subject: {
            id: number;
            name: string;
        };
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
    } & {
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        schedule_id: number | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateGradeDto: UpdateGradeDto): Promise<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        schedule_id: number | null;
    }>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__GradeClient<{
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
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
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
        created_at: Date;
        id: number;
        student_id: number;
        subject_id: number;
        teacher_id: number;
        schedule_id: number | null;
    }>;
}
