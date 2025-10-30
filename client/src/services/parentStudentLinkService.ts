
import api from './api';

export const getParentsOfStudent = async (studentId: number) => {
  const response = await api.get(`/parent-student-links/${studentId}/parents`);
  return response.data;
};

export const linkParentToStudent = async (studentId: number, parentId: number) => {
  const response = await api.post(`/parent-student-links/${studentId}/parents`, { parentId });
  return response.data;
};

export const unlinkParentFromStudent = async (studentId: number, parentId: number) => {
  const response = await api.delete(`/parent-student-links/${studentId}/parents/${parentId}`);
  return response.data;
};

export const searchParents = async (query: string) => {
  const response = await api.get(`/users`, { params: { role: 'parent', search: query } });
  return response.data;
};
