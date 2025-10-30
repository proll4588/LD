import api from './api';

export const getHomeworkForSchedule = async (scheduleId) => {
  const response = await api.get(`/homework/for-schedule/${scheduleId}`);
  return response.data;
};

export const createHomework = async (data) => {
  const response = await api.post('/homework', data);
  return response.data;
};

export const updateHomework = async (id, data) => {
  const response = await api.patch(`/homework/${id}`, data);
  return response.data;
};

export const deleteHomework = async (id) => {
  const response = await api.delete(`/homework/${id}`);
  return response.data;
};
