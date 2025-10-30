import { AttendanceStatus } from '@prisma/client';
export declare class AttendanceUpdateDto {
    studentId: number;
    status: AttendanceStatus;
    reason?: string;
}
export declare class UpdateLessonAttendanceDto {
    scheduleId: number;
    updates: AttendanceUpdateDto[];
}
