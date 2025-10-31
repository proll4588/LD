import api from './api';
import type { Subject } from '../types/models';

export interface CreateSubjectPayload {
  name: string;
}

export interface UpdateSubjectPayload extends Partial<CreateSubjectPayload> {}

export const getSubjects = async (): Promise<Subject[]> => {
  const response = await api.get<Subject[]>('/subjects');
  return response.data;
};

export const createSubject = async (data: CreateSubjectPayload): Promise<Subject> => {
  const response = await api.post<Subject>('/subjects', data);
  return response.data;
};

export const updateSubject = async (id: number, data: UpdateSubjectPayload): Promise<Subject> => {
  const response = await api.patch<Subject>(`/subjects/${id}`, data);
  return response.data;
};

export const deleteSubject = async (id: number): Promise<void> => {
  await api.delete(`/subjects/${id}`);
};