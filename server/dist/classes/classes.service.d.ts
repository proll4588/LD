import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class ClassesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createClassDto: CreateClassDto): Promise<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        periods: {
            period_type: import("@prisma/client").$Enums.PeriodType;
            index: number;
            start_date: Date;
            id: number;
            class_id: number;
            end_date: Date;
        }[];
        academic_year: {
            start_date: Date;
            id: number;
            end_date: Date;
            year_name: string;
        };
        main_teacher: {
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            created_at: Date;
            updated_at: Date;
        };
    } & {
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__ClassClient<({
        periods: {
            period_type: import("@prisma/client").$Enums.PeriodType;
            index: number;
            start_date: Date;
            id: number;
            class_id: number;
            end_date: Date;
        }[];
        academic_year: {
            start_date: Date;
            id: number;
            end_date: Date;
            year_name: string;
        };
        main_teacher: {
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            created_at: Date;
            updated_at: Date;
        };
    } & {
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateClassDto: UpdateClassDto): Promise<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__ClassClient<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    enrollStudent(classId: number, studentId: number): Promise<{
        class_id: number;
        student_id: number;
    }>;
    assignTeacher(classId: number, teacherId: number, subjectId: number): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getEnrolledStudents(classId: number): Promise<{
        id: number;
        role: import("@prisma/client").$Enums.Role;
        login: string;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        email: string;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    }[]>;
    unenrollStudent(classId: number, studentId: number): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        class_id: number;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAssignedTeachers(classId: number): import("@prisma/client").Prisma.PrismaPromise<({
        subject: {
            name: string;
            id: number;
        };
        teacher: {
            id: number;
            role: import("@prisma/client").$Enums.Role;
            login: string;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string;
            phone_number: string | null;
            created_at: Date;
            updated_at: Date;
        };
    } & {
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    })[]>;
    unassignTeacher(assignmentId: number): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
