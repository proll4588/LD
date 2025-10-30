import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): import("@prisma/client").Prisma.Prisma__ClassClient<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    enrollStudent(id: string, enrollStudentDto: EnrollStudentDto): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        class_id: number;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    assignTeacher(id: string, assignTeacherDto: AssignTeacherDto): import("@prisma/client").Prisma.Prisma__TeacherSubjectAssignmentClient<{
        id: number;
        teacher_id: number;
        class_id: number;
        subject_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getEnrolledStudents(id: string): import("@prisma/client").Prisma.PrismaPromise<({
        student: {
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
    } & {
        class_id: number;
        student_id: number;
    })[]>;
    unenrollStudent(classId: string, studentId: string): import("@prisma/client").Prisma.Prisma__StudentClassEnrollmentClient<{
        class_id: number;
        student_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getAssignedTeachers(id: string): import("@prisma/client").Prisma.PrismaPromise<({
        subject: {
            id: number;
            name: string;
        };
        teacher: {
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
            year_name: string;
            start_date: Date;
            end_date: Date;
        };
        main_teacher: {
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
    } & {
        id: number;
        name: string;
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
    } & {
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateClassDto: UpdateClassDto): import("@prisma/client").Prisma.Prisma__ClassClient<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__ClassClient<{
        id: number;
        name: string;
        academic_year_id: number;
        main_teacher_id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
