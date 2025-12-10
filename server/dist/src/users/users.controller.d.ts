import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<{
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
    }>;
    findAll(role?: string, search?: string): import("@prisma/client").Prisma.PrismaPromise<{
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
    findOne(id: string, req: any): Promise<({
        student_enrollments: ({
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
                max_lessons_per_day: number;
                grading_mode: import("@prisma/client").$Enums.PeriodType | null;
            };
        } & {
            class_id: number;
            student_id: number;
        })[];
    } & {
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
    }) | null>;
    getHomework(id: string, req: any, startDate?: string, endDate?: string): import("@prisma/client").Prisma.PrismaPromise<({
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
    getGrades(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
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
    getSchedule(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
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
    getAttendance(id: string, req: any): import("@prisma/client").Prisma.PrismaPromise<({
        schedule: {
            assignment: {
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
    getChildren(id: string, req: any): Promise<({
        student_enrollments: ({
            class: {
                id: number;
                name: string;
                academic_year_id: number;
                main_teacher_id: number;
                max_lessons_per_day: number;
                grading_mode: import("@prisma/client").$Enums.PeriodType | null;
            };
        } & {
            class_id: number;
            student_id: number;
        })[];
    } & {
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
    })[]>;
    regenerateActivationToken(id: string): Promise<{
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
    }>;
    resetPassword(id: string): Promise<{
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
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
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
    }>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__UserClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
