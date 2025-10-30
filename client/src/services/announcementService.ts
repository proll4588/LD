import api from "./api";
import type { Announcement } from "../types/models";

export interface CreateAnnouncementPayload {
    title: string;
    content: string;
    target_class_id?: number | null;
}

export interface UpdateAnnouncementPayload {
    title?: string;
    content?: string;
    target_class_id?: number | null;
}

export const getAnnouncements = async (): Promise<Announcement[]> => {
    const response = await api.get("/announcements");
    return response.data;
};

export const createAnnouncement = async (
    payload: CreateAnnouncementPayload
): Promise<Announcement> => {
    const response = await api.post("/announcements", payload);
    return response.data;
};

export const updateAnnouncement = async (
    id: number,
    payload: UpdateAnnouncementPayload
): Promise<Announcement> => {
    const response = await api.patch(`/announcements/${id}`, payload);
    return response.data;
};

export const deleteAnnouncement = async (id: number): Promise<void> => {
    await api.delete(`/announcements/${id}`);
};
