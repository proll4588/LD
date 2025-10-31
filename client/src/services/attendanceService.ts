import api from "./api";
import type { AttendanceStatus } from "../types/models";

export interface AttendanceUpdatePayload {
    student_id: number;
    status: AttendanceStatus;
    reason?: string;
}

export interface LessonAttendance {
    student_id: number;
    student_name: string;
    status: AttendanceStatus | null;
    reason: string | null;
}


export const getAttendanceForLesson = async (scheduleId: number): Promise<LessonAttendance[]> => {
    const response = await api.get<LessonAttendance[]>(`/attendance/lesson/${scheduleId}`);
    return response.data;
};

export const updateLessonAttendance = async (
    scheduleId: number,
    updates: AttendanceUpdatePayload[]
): Promise<void> => {
    await api.patch(`/attendance/lesson/${scheduleId}`, {
        updates,
    });
};