import api from './api';

export const getAcademicYears = async () => {
  const response = await api.get('/academic-years');
  return response.data;
};

export const createAcademicYear = async (data) => {
  const response = await api.post('/academic-years', data);
  return response.data;
};

export const updateAcademicYear = async (id, data) => {
  const response = await api.patch(`/academic-years/${id}`, data);
  return response.data;
};

export const deleteAcademicYear = async (id) => {
  const response = await api.delete(`/academic-years/${id}`);
  return response.data;
};
