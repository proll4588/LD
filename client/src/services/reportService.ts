
import api from './api';

export const getStudentGradesReport = async (studentId: number, subjectId?: number, academicYearId?: number) => {
  const params: any = {};
  if (subjectId) params.subjectId = subjectId;
  if (academicYearId) params.academicYearId = academicYearId;
  const response = await api.get(`/reports/student-grades/${studentId}`, { params });
  return response.data;
};

export const getStudentAttendanceReport = async (studentId: number, startDate?: string, endDate?: string) => {
  const params: any = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const response = await api.get(`/reports/student-attendance/${studentId}`, { params });
  return response.data;
};
