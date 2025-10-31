import api from './api';
import type { User } from '../types/models';

interface LoginResponse {
  user: User;
  access_token: string;
}

export const login = async (login: string, password: string): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', { login, password });
  return response.data;
};

export const getProfile = async (): Promise<User> => {
  const response = await api.get<User>('/auth/profile');
  return response.data;
};
