import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): import("@prisma/client").Prisma.Prisma__ClassClient<{
        name: string;
        id: number;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    enrollStudent(id: string, enrollStudentDto: EnrollStudentDto): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        student_id: number;
        class_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    assignTeacher(id: string, assignTeacherDto: AssignTeacherDto): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        class_id: number;
        teacher_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getEnrolledStudents(id: string): import("@prisma/client").Prisma.PrismaPromise<({
        student: {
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
        student_id: number;
        class_id: number;
    })[]>;
    unenrollStudent(classId: string, studentId: string): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        student_id: number;
        class_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAssignedTeachers(id: string): import("@prisma/client").Prisma.PrismaPromise<({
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
        subject: {
            name: string;
            id: number;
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
        academic_year: {
            id: number;
            year_name: string;
            start_date: Date;
            end_date: Date;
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
        id: number;
        academic_year_id: number;
        main_teacher_id: number;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<({
        academic_year: {
            id: number;
            year_name: string;
            start_date: Date;
            end_date: Date;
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
        id: number;
        academic_year_id: number;
        main_teacher_id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateClassDto: UpdateClassDto): import("@prisma/client").Prisma.Prisma__ClassClient<{
        name: string;
        id: number;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<{
        name: string;
        id: number;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
