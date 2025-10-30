import { PrismaService } from '../prisma/prisma.service';
export declare class ParentStudentLinksService {
    private prisma;
    constructor(prisma: PrismaService);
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
