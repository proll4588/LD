import { ParentStudentLinksService } from './parent-student-links.service';
export declare class ParentStudentLinksController {
    private readonly parentStudentLinksService;
    constructor(parentStudentLinksService: ParentStudentLinksService);
    getParentsOfStudent(studentId: number): Promise<{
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
    }[]>;
    linkParentToStudent(studentId: number, parentId: number): Promise<{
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
    }>;
    unlinkParentFromStudent(studentId: number, parentId: number): Promise<{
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
    }>;
}
