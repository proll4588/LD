import { PrismaService } from '../prisma/prisma.service';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getStudentGradesReport(studentId: number, subjectId?: number, academicYearId?: number): Promise<{
        student: {
            role: undefined;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            id: number;
        };
        grades: {
            id: number;
            date: string;
            subject: string;
            grade: string;
            grade_type: import("@prisma/client").$Enums.GradeType;
            teacher: string;
            comment: string | null;
        }[];
    }>;
    getStudentAttendanceReport(studentId: number, startDate?: Date, endDate?: Date): Promise<{
        student: {
            role: undefined;
            first_name: string;
            last_name: string;
            middle_name: string | null;
            id: number;
        };
        attendance: {
            id: number;
            date: string;
            lesson_number: number;
            class: string;
            subject: string;
            teacher: string;
            status: import("@prisma/client").$Enums.AttendanceStatus;
            reason: string | null;
        }[];
    }>;
}
