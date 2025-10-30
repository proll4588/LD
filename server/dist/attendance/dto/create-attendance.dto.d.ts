import { AttendanceStatus } from '@prisma/client';
export declare class CreateAttendanceDto {
    student_id: number;
    schedule_id: number;
    status: AttendanceStatus;
    reason?: string;
}
