import api from "./api";
import type { Homework } from "../types/models";

export interface CreateHomeworkPayload {
    schedule_id: number;
    description: string;
    next_lesson_schedule_id?: number;
    attachment_url?: string;
}

export interface UpdateHomeworkPayload extends Partial<CreateHomeworkPayload> {}

export const getHomeworkForSchedule = async (
    scheduleId: number
): Promise<Homework[]> => {
    const response = await api.get<Homework[]>(
        `/homework/for-schedule/${scheduleId}`
    );
    return response.data;
};

export const createHomework = async (
    data: CreateHomeworkPayload
): Promise<Homework> => {
    const response = await api.post<Homework>("/homework", data);
    return response.data;
};

export const updateHomework = async (
    id: number,
    data: UpdateHomeworkPayload
): Promise<Homework> => {
    const response = await api.patch<Homework>(`/homework/${id}`, data);
    return response.data;
};

export const deleteHomework = async (id: number): Promise<void> => {
    await api.delete(`/homework/${id}`);
};
