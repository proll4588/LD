import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getStudentGradesReport(studentId: number, subjectId?: string, academicYearId?: string): Promise<{
        student: {
            role: undefined;
            id: number;
            first_name: string;
            last_name: string;
            middle_name: string | null;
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
    getStudentAttendanceReport(studentId: number, startDate?: string, endDate?: string): Promise<{
        student: {
            role: undefined;
            id: number;
            first_name: string;
            last_name: string;
            middle_name: string | null;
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
