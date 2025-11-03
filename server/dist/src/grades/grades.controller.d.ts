import { GradesService } from './grades.service';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { CreateHomeworkGradeDto } from './dto/create-homework-grade.dto';
export declare class GradesController {
    private readonly gradesService;
    constructor(gradesService: GradesService);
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
    createOrUpdateHomeworkGrade(createHomeworkGradeDto: CreateHomeworkGradeDto, req: any): Promise<{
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
    getGradebook(classId: string, startDate?: string, endDate?: string, subjectId?: string, teacherId?: string): Promise<{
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
    getPeriods(classId: string): Promise<{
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
    getStudentGradebook(studentId: string, startDate?: string, endDate?: string): Promise<{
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
    findOne(id: string): import("@prisma/client").Prisma.Prisma__GradeClient<({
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
    update(id: string, updateGradeDto: UpdateGradeDto): Promise<{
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
    remove(id: string): import("@prisma/client").Prisma.Prisma__GradeClient<{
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
}
