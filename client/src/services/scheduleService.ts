import api from './api';
import type { Schedule } from '../types/models';

export interface CreateSchedulePayload {
  assignment_id: number;
  lesson_date: string;
  lesson_number: number;
  room_number?: string;
  lesson_topic?: string;
}

export interface UpdateSchedulePayload extends Partial<CreateSchedulePayload> {}

export const getSchedules = async (): Promise<Schedule[]> => {
  const response = await api.get<Schedule[]>('/schedule');
  return response.data;
};

export const getMySchedule = async (): Promise<Schedule[]> => {
  const response = await api.get<Schedule[]>('/schedule/my');
  return response.data;
};

export const createSchedule = async (data: CreateSchedulePayload): Promise<Schedule> => {
  const response = await api.post<Schedule>('/schedule', data);
  return response.data;
};

export const updateSchedule = async (id: number, data: UpdateSchedulePayload): Promise<Schedule> => {
  const response = await api.patch<Schedule>(`/schedule/${id}`, data);
  return response.data;
};

export const deleteSchedule = async (id: number): Promise<void> => {
  await api.delete(`/schedule/${id}`);
};
