import api from './api';
import type { AcademicYear } from '../types/models';

export const getAcademicYears = async (): Promise<AcademicYear[]> => {
  const response = await api.get<AcademicYear[]>('/academic-years');
  return response.data;
};

export const createAcademicYear = async (data: Omit<AcademicYear, 'id'>): Promise<AcademicYear> => {
  const response = await api.post<AcademicYear>('/academic-years', data);
  return response.data;
};

export const updateAcademicYear = async (id: number, data: Omit<AcademicYear, 'id'>): Promise<AcademicYear> => {
  const response = await api.patch<AcademicYear>(`/academic-years/${id}`, data);
  return response.data;
};

export const deleteAcademicYear = async (id: number): Promise<void> => {
  await api.delete(`/academic-years/${id}`);
};