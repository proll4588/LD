import api from './api';
import type { User } from '../types/models';

export interface GradesReportRow {
  id: number;
  date: string; // YYYY-MM-DD
  subject: string; // subject name
  grade: string;
  grade_type: string;
  teacher: string; // "Last First"
  comment?: string;
}

export interface GradesReport {
  student: User;
  grades: GradesReportRow[];
}

export interface AttendanceReportRow {
  id: number;
  date: string; // YYYY-MM-DD
  lesson_number: number;
  class: string;
  subject: string;
  teacher: string; // "Last First"
  status: string;
  reason?: string | null;
}

export interface AttendanceReport {
  student: User;
  attendance: AttendanceReportRow[];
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
