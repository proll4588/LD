import api from "./api";
import type { Schedule } from "../types/models";

export interface CreateSchedulePayload {
    assignment_id: number;
    lesson_date: string;
    lesson_number: number;
    room_number?: string;
    lesson_topic?: string;
}

export interface UpdateSchedulePayload extends Partial<CreateSchedulePayload> {}

export const getSchedules = async (): Promise<Schedule[]> => {
    const response = await api.get<Schedule[]>("/schedule");
    return response.data;
};

export const getMySchedule = async (
    startDate?: string,
    endDate?: string
): Promise<Schedule[]> => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    const queryString = params.toString();
    const url = `/schedule/my${queryString ? `?${queryString}` : ""}`;
    const response = await api.get<Schedule[]>(url);
    return response.data;
};

export const createSchedule = async (
    data: CreateSchedulePayload
): Promise<Schedule> => {
    const response = await api.post<Schedule>("/schedule", data);
    return response.data;
};

export const ensureSchedule = async (
    data: CreateSchedulePayload
): Promise<Schedule> => {
    const response = await api.post<Schedule>("/schedule/ensure", data);
    return response.data;
};

export const updateSchedule = async (
    id: number,
    data: UpdateSchedulePayload
): Promise<Schedule> => {
    const response = await api.patch<Schedule>(`/schedule/${id}`, data);
    return response.data;
};

export const deleteSchedule = async (id: number): Promise<void> => {
    await api.delete(`/schedule/${id}`);
};

// Интерфейсы для шаблонов расписания
export interface ScheduleTemplate {
    id: number;
    class_id: number;
    day_of_week: number; // 1=Понедельник, 2=Вторник, ..., 7=Воскресенье
    lesson_number: number;
    assignment_id: number;
    room_number?: string;
    assignment: Schedule["assignment"];
}

export interface CreateScheduleTemplatePayload {
    class_id: number;
    day_of_week: number;
    lesson_number: number;
    assignment_id: number;
    room_number?: string;
}

export interface UpdateScheduleTemplatePayload
    extends Partial<CreateScheduleTemplatePayload> {}

// Методы для работы с шаблонами
export const getScheduleTemplate = async (
    classId: number
): Promise<ScheduleTemplate[]> => {
    const response = await api.get<ScheduleTemplate[]>(
        `/schedule/templates/${classId}`
    );
    return response.data;
};

export const createScheduleTemplate = async (
    data: CreateScheduleTemplatePayload
): Promise<ScheduleTemplate> => {
    const response = await api.post<ScheduleTemplate>(
        "/schedule/templates",
        data
    );
    return response.data;
};

export const updateScheduleTemplate = async (
    id: number,
    data: UpdateScheduleTemplatePayload
): Promise<ScheduleTemplate> => {
    const response = await api.patch<ScheduleTemplate>(
        `/schedule/templates/${id}`,
        data
    );
    return response.data;
};

export const deleteScheduleTemplate = async (id: number): Promise<void> => {
    await api.delete(`/schedule/templates/${id}`);
};
