import { ParentStudentLinksService } from './parent-student-links.service';
export declare class ParentStudentLinksController {
    private readonly parentStudentLinksService;
    constructor(parentStudentLinksService: ParentStudentLinksService);
    getParentsOfStudent(studentId: number): Promise<{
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
    linkParentToStudent(studentId: number, parentId: number): Promise<{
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
    unlinkParentFromStudent(studentId: number, parentId: number): Promise<{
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
}
