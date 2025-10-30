import api from './api';

export const getSchedules = async () => {
  const response = await api.get('/schedule');
  return response.data;
};

export const getMySchedule = async () => {
  const response = await api.get('/schedule/my');
  return response.data;
};

export const createSchedule = async (data) => {
  const response = await api.post('/schedule', data);
  return response.data;
};

export const updateSchedule = async (id, data) => {
  const response = await api.patch(`/schedule/${id}`, data);
  return response.data;
};

export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedule/${id}`);
  return response.data;
};
