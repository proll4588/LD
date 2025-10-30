import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<{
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
        id: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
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
        id: number;
    }[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__UserClient<{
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
        id: number;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    getHomework(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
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
    } & {
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        due_date: Date;
        attachment_url: string | null;
    })[]>;
    getGrades(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
        teacher: {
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
            id: number;
        };
        subject: {
            id: number;
            name: string;
        };
    } & {
        created_at: Date;
        id: number;
        teacher_id: number;
        subject_id: number;
        student_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
    })[]>;
    getSchedule(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
            teacher: {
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
                id: number;
            };
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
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
    getAttendance(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
                teacher: {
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
                    id: number;
                };
                class: {
                    id: number;
                    name: string;
                    academic_year_id: number;
                    main_teacher_id: number;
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
    getChildren(id: string, req: any): Promise<{
        role: import("@prisma/client").$Enums.Role;
        login: string;
        first_name: string;
        last_name: string;
        middle_name: string | null;
        id: number;
    }[]>;
    update(id: string, updateUserDto: UpdateUserDto): import("@prisma/client").Prisma.Prisma__UserClient<{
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
        id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__UserClient<{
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
        id: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
