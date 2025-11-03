import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createUserDto: CreateUserDto): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
    findAll(role?: string, search?: string): import("@prisma/client").Prisma.PrismaPromise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__UserClient<({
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
            student_id: number;
            class_id: number;
        })[];
    } & {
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findOneByLogin(login: string): import("@prisma/client").Prisma.Prisma__UserClient<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateUserDto: UpdateUserDto): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__UserClient<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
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
                class_id: number;
                teacher_id: number;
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
                class_id: number;
                teacher_id: number;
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
        created_at: Date;
        id: number;
        schedule_id: number;
        description: string;
        next_lesson_schedule_id: number | null;
        attachment_url: string | null;
    })[]>;
    getGradesForStudent(studentId: number): import("@prisma/client").Prisma.PrismaPromise<({
        teacher: {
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
        student_id: number;
        schedule_id: number | null;
        teacher_id: number;
        subject_id: number;
        grade: string;
        grade_type: import("@prisma/client").$Enums.GradeType;
        date: Date;
        comment: string | null;
    })[]>;
    getScheduleForStudent(studentId: number): import("@prisma/client").Prisma.PrismaPromise<({
        assignment: {
            teacher: {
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
                created_at: Date;
                updated_at: Date;
                id: number;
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
            class_id: number;
            teacher_id: number;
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
                    created_at: Date;
                    updated_at: Date;
                    id: number;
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
                class_id: number;
                teacher_id: number;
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
        student_id: number;
        schedule_id: number;
        status: import("@prisma/client").$Enums.AttendanceStatus;
        reason: string | null;
    })[]>;
    getChildrenForParent(parentId: number): Promise<({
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
            student_id: number;
            class_id: number;
        })[];
    } & {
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
        created_at: Date;
        updated_at: Date;
        id: number;
    })[]>;
    validateActivationToken(activationToken: string): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
    activateUser(activationToken: string, login: string, password: string): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
    regenerateActivationToken(userId: number): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
    resetPassword(userId: number): Promise<{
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
        created_at: Date;
        updated_at: Date;
        id: number;
    }>;
}
