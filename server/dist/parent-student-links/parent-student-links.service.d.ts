import { PrismaService } from '../prisma/prisma.service';
export declare class ParentStudentLinksService {
    private prisma;
    constructor(prisma: PrismaService);
    getParentsOfStudent(studentId: number): Promise<{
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
    linkParentToStudent(studentId: number, parentId: number): Promise<{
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
    unlinkParentFromStudent(studentId: number, parentId: number): Promise<{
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
}
