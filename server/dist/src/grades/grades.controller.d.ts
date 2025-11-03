import { GradesService } from './grades.service';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { CreateHomeworkGradeDto } from './dto/create-homework-grade.dto';
export declare class GradesController {
    private readonly gradesService;
    constructor(gradesService: GradesService);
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
    createOrUpdateHomeworkGrade(createHomeworkGradeDto: CreateHomeworkGradeDto, req: any): Promise<{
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
    getGradebook(classId: string, startDate?: string, endDate?: string, subjectId?: string, teacherId?: string): Promise<{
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
    update(id: string, updateGradeDto: UpdateGradeDto): Promise<{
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
    remove(id: string): import("@prisma/client").Prisma.Prisma__GradeClient<{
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
}
