import api from './api';
import type { User, Grade, Attendance, Homework } from '../types/models';

export interface CreateUserPayload {
  login?: string;
  password?: string; // Опционально - если не указан, генерируется инвайт-код
  role: 'student' | 'parent' | 'teacher' | 'admin';
  first_name: string;
  last_name: string;
  middle_name?: string;
  email?: string;
  phone_number?: string;
}

export interface UpdateUserPayload extends Partial<CreateUserPayload> {}

export interface ValidateActivationResponse {
  valid: boolean;
  first_name: string;
  last_name: string;
  middle_name?: string;
  email?: string;
  role: string;
}

export interface ActivateUserPayload {
  activation_token: string;
  login: string;
  password: string;
}

export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<User[]>('/users');
  return response.data;
};

export const createUser = async (userData: CreateUserPayload): Promise<User> => {
  const response = await api.post<User>('/users', userData);
  return response.data;
};

export const updateUser = async (id: number, userData: UpdateUserPayload): Promise<User> => {
  const response = await api.patch<User>(`/users/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export const getStudentGrades = async (studentId: number): Promise<Grade[]> => {
  const response = await api.get<Grade[]>(`/users/${studentId}/grades`);
  return response.data;
};

export const getStudentAttendance = async (studentId: number): Promise<Attendance[]> => {
  const response = await api.get<Attendance[]>(`/users/${studentId}/attendance`);
  return response.data;
};

export const getHomeworkForStudent = async (
  studentId: number,
  startDate?: string,
  endDate?: string
): Promise<Homework[]> => {
  const params = new URLSearchParams();
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  
  const url = `/users/${studentId}/homework${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await api.get<Homework[]>(url);
  return response.data;
};

// Методы для активации аккаунта

export const validateActivationToken = async (token: string): Promise<ValidateActivationResponse> => {
  const response = await api.get<ValidateActivationResponse>(`/activation/validate/${token}`);
  return response.data;
};

export const activateUser = async (payload: ActivateUserPayload): Promise<User> => {
  const response = await api.post<User>('/activation/activate', payload);
  return response.data;
};

export const regenerateActivationToken = async (userId: number): Promise<User> => {
  const response = await api.post<User>(`/users/${userId}/regenerate-activation-token`);
  return response.data;
};

export const resetPassword = async (userId: number): Promise<User> => {
  const response = await api.post<User>(`/users/${userId}/reset-password`);
  return response.data;
};
