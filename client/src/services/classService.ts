import api from './api';

export const getClasses = async () => {
  const response = await api.get('/classes');
  return response.data;
};

export const createClass = async (data) => {
  const response = await api.post('/classes', data);
  return response.data;
};

export const updateClass = async (id, data) => {
  const response = await api.patch(`/classes/${id}`, data);
  return response.data;
};

export const deleteClass = async (id) => {
  const response = await api.delete(`/classes/${id}`);
  return response.data;
};

export const enrollStudent = async (classId, studentId) => {
  const response = await api.post(`/classes/${classId}/students`, { student_id: studentId });
  return response.data;
};

export const assignTeacher = async (classId, teacherId, subjectId) => {
  const response = await api.post(`/classes/${classId}/teachers`, { teacher_id: teacherId, subject_id: subjectId });
  return response.data;
};

export const getEnrolledStudents = async (classId) => {
  const response = await api.get(`/classes/${classId}/students`);
  return response.data;
};

export const unenrollStudent = async (classId, studentId) => {
  const response = await api.delete(`/classes/${classId}/students/${studentId}`);
  return response.data;
};

export const getAssignedTeachers = async (classId) => {
  const response = await api.get(`/classes/${classId}/teachers`);
  return response.data;
};

export const unassignTeacher = async (classId, assignmentId) => {
  const response = await api.delete(`/classes/${classId}/teachers/${assignmentId}`);
  return response.data;
};
