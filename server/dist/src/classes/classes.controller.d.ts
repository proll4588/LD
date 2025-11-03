import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): Promise<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
    }>;
    enrollStudent(id: string, enrollStudentDto: EnrollStudentDto): Promise<{
        class_id: number;
        student_id: number;
    }>;
    assignTeacher(id: string, assignTeacherDto: AssignTeacherDto): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        teacher_id: number;
        class_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getEnrolledStudents(id: string): Promise<{
        id: number;
        login: string | null;
        activation_token: string | null;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string | null;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        email: string | null;
        phone_number: string | null;
        is_activated: boolean;
        activation_token_expires_at: Date | null;
        created_at: Date;
        updated_at: Date;
    }[]>;
    unenrollStudent(classId: string, studentId: string): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        class_id: number;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAssignedTeachers(id: string): import("@prisma/client").Prisma.PrismaPromise<({
        teacher: {
            id: number;
            login: string | null;
            activation_token: string | null;
            role: import("@prisma/client").$Enums.Role;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token_expires_at: Date | null;
            created_at: Date;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
    } & {
        id: number;
        teacher_id: number;
        class_id: number;
        subject_id: number;
    })[]>;
    unassignTeacher(assignmentId: string): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        teacher_id: number;
        class_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        academic_year: {
            id: number;
            start_date: Date;
            year_name: string;
            end_date: Date;
        };
        main_teacher: {
            id: number;
            login: string | null;
            activation_token: string | null;
            role: import("@prisma/client").$Enums.Role;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token_expires_at: Date | null;
            created_at: Date;
            updated_at: Date;
        };
        periods: {
            id: number;
            class_id: number;
            period_type: import("@prisma/client").$Enums.PeriodType;
            index: number;
            start_date: Date;
            end_date: Date;
        }[];
    } & {
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<({
        academic_year: {
            id: number;
            start_date: Date;
            year_name: string;
            end_date: Date;
        };
        main_teacher: {
            id: number;
            login: string | null;
            activation_token: string | null;
            role: import("@prisma/client").$Enums.Role;
            password_hash: string | null;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            email: string | null;
            phone_number: string | null;
            is_activated: boolean;
            activation_token_expires_at: Date | null;
            created_at: Date;
            updated_at: Date;
        };
        periods: {
            id: number;
            class_id: number;
            period_type: import("@prisma/client").$Enums.PeriodType;
            index: number;
            start_date: Date;
            end_date: Date;
        }[];
    } & {
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateClassDto: UpdateClassDto): Promise<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
    }>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
