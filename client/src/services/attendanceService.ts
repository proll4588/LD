import api from "./api";
import { AttendanceStatus } from "../types/models";

export interface AttendanceUpdatePayload {
    studentId: number;
    status: AttendanceStatus;
    reason?: string;
}

export const getAttendanceForLesson = async (scheduleId: number) => {
    const response = await api.get(`/attendance/lesson/${scheduleId}`);
    return response.data;
};

export const updateLessonAttendance = async (
    scheduleId: number,
    updates: AttendanceUpdatePayload[]
) => {
    const response = await api.patch(`/attendance/lesson/${scheduleId}`, {
        scheduleId,
        updates,
    });
    return response.data;
};
