import api from './api';
import type { User } from '../types/models';

export const getParentsOfStudent = async (studentId: number): Promise<User[]> => {
  const response = await api.get<User[]>(`/parent-student-links/${studentId}/parents`);
  return response.data;
};

export const linkParentToStudent = async (studentId: number, parentId: number): Promise<void> => {
  await api.post(`/parent-student-links/${studentId}/parents`, { parentId });
};

export const unlinkParentFromStudent = async (studentId: number, parentId: number): Promise<void> => {
  await api.delete(`/parent-student-links/${studentId}/parents/${parentId}`);
};

export const searchParents = async (query: string): Promise<User[]> => {
  const response = await api.get<User[]>('/users', { params: { role: 'parent', search: query } });
  return response.data;
};
