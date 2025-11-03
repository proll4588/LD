import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createUserDto: CreateUserDto): Promise<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    }[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__UserClient<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findOneByLogin(login: string): import("@prisma/client").Prisma.Prisma__UserClient<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateUserDto: UpdateUserDto): import("@prisma/client").Prisma.Prisma__UserClient<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__UserClient<{
        id: number;
        login: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        password_hash: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        phone_number: string | null;
        created_at: Date;
        updated_at: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getHomeworkForStudent(studentId: number, startDate?: string, endDate?: string): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
                subject: {
                    id: number;
                    name: string;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
        next_lesson_schedule: ({
            assignment: {
                subject: {
                    id: number;
                    name: string;
                };
            } & {
                id: number;
                teacher_id: number;
                class_id: number;
                subject_id: number;
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        }) | null;
    } & {
        id: number;
        created_at: Date;
        next_lesson_schedule_id: number | null;
        schedule_id: number;
        description: string;
        attachment_url: string | null;
    })[]>;
    getGradesForStudent(studentId: number): import("@prisma/client").Prisma.PrismaPromise<({
        teacher: {
            id: number;
            login: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            password_hash: string;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            phone_number: string | null;
            created_at: Date;
            updated_at: Date;
        };
        subject: {
            id: number;
            name: string;
        };
    } & {
        id: number;
        created_at: Date;
        grade: string;
        schedule_id: number | null;
        teacher_id: number;
        subject_id: number;
        student_id: number;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
    })[]>;
    getScheduleForStudent(studentId: number): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
            teacher: {
                id: number;
                login: string;
                email: string;
                role: import("@prisma/client").$Enums.Role;
                password_hash: string;
                first_name: string;
                last_name: string;
                middle_name: string | null;
                phone_number: string | null;
                created_at: Date;
                updated_at: Date;
            };
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
                max_lessons_per_day: number;
                grading_mode: import("@prisma/client").$Enums.PeriodType | null;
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
        };
    } & {
        id: number;
        assignment_id: number;
        lesson_date: Date;
        lesson_number: number;
        room_number: string | null;
        lesson_topic: string | null;
    })[]>;
    getAttendanceForStudent(studentId: number): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
                teacher: {
                    id: number;
                    login: string;
                    email: string;
                    role: import("@prisma/client").$Enums.Role;
                    password_hash: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    phone_number: string | null;
                    created_at: Date;
                    updated_at: Date;
                };
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
                    max_lessons_per_day: number;
                    grading_mode: import("@prisma/client").$Enums.PeriodType | null;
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
            };
        } & {
            id: number;
            assignment_id: number;
            lesson_date: Date;
            lesson_number: number;
            room_number: string | null;
            lesson_topic: string | null;
        };
    } & {
        id: number;
        schedule_id: number;
        student_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    })[]>;
    getChildrenForParent(parentId: number): Promise<{
        id: number;
        login: string;
        role: import("@prisma/client").$Enums.Role;
        first_name: string;
        last_name: string;
        middle_name: string | null;
    }[]>;
}
