import api from './api';
import type { Grade, Attendance } from '../types/models';

export interface GradesReport {
  // Define the structure of the grades report based on the backend response
  grades: Grade[];
  // Add other fields if the backend returns more data
}

export interface AttendanceReport {
  // Define the structure of the attendance report based on the backend response
  attendance: Attendance[];
  // Add other fields if the backend returns more data
}

export const getStudentGradesReport = async (studentId: number, subjectId?: number, academicYearId?: number): Promise<GradesReport> => {
  const params: any = {};
  if (subjectId) params.subjectId = subjectId;
  if (academicYearId) params.academicYearId = academicYearId;
  const response = await api.get<GradesReport>(`/reports/student-grades/${studentId}`, { params });
  return response.data;
};

export const getStudentAttendanceReport = async (studentId: number, startDate?: string, endDate?: string): Promise<AttendanceReport> => {
  const params: any = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const response = await api.get<AttendanceReport>(`/reports/student-attendance/${studentId}`, { params });
  return response.data;
};
