import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): Promise<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }>;
    enrollStudent(id: string, enrollStudentDto: EnrollStudentDto): Promise<{
        class_id: number;
        student_id: number;
    }>;
    assignTeacher(id: string, assignTeacherDto: AssignTeacherDto): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getEnrolledStudents(id: string): Promise<{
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
    unenrollStudent(classId: string, studentId: string): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        class_id: number;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAssignedTeachers(id: string): import("@prisma/client").Prisma.PrismaPromise<({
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
    unassignTeacher(assignmentId: string): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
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
    findOne(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<({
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
    update(id: string, updateClassDto: UpdateClassDto): Promise<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<{
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
        max_lessons_per_day: number;
        grading_mode: import("@prisma/client").$Enums.PeriodType | null;
        id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
