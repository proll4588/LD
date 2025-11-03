import api from './api';
import type { Class, User, TeacherSubjectAssignment, PeriodType } from '../types/models';

export interface CreateClassPayload {
  name: string;
  academic_year_id: number;
  main_teacher_id: number;
  max_lessons_per_day?: number;
  grading_mode?: PeriodType;
  periods?: Array<{
    period_type: PeriodType;
    index: number;
    start_date: string; // ISO date (YYYY-MM-DD)
  }>;
}

export interface UpdateClassPayload extends Partial<CreateClassPayload> {}

export const getClasses = async (): Promise<Class[]> => {
  const response = await api.get<Class[]>('/classes');
  return response.data;
};

export const createClass = async (data: CreateClassPayload): Promise<Class> => {
  const response = await api.post<Class>('/classes', data);
  return response.data;
};

export const updateClass = async (id: number, data: UpdateClassPayload): Promise<Class> => {
  const response = await api.patch<Class>(`/classes/${id}`, data);
  return response.data;
};

export const deleteClass = async (id: number): Promise<void> => {
  await api.delete(`/classes/${id}`);
};

export const enrollStudent = async (classId: number, studentId: number): Promise<void> => {
  await api.post(`/classes/${classId}/students`, { student_id: studentId });
};

export const assignTeacher = async (classId: number, teacherId: number, subjectId: number): Promise<TeacherSubjectAssignment> => {
  const response = await api.post<TeacherSubjectAssignment>(`/classes/${classId}/teachers`, { teacher_id: teacherId, subject_id: subjectId });
  return response.data;
};

export const getEnrolledStudents = async (classId: number): Promise<User[]> => {
  const response = await api.get<User[]>(`/classes/${classId}/students`);
  return response.data;
};

export const unenrollStudent = async (classId: number, studentId: number): Promise<void> => {
  await api.delete(`/classes/${classId}/students/${studentId}`);
};

export const getAssignedTeachers = async (classId: number): Promise<TeacherSubjectAssignment[]> => {
  const response = await api.get<TeacherSubjectAssignment[]>(`/classes/${classId}/teachers`);
  return response.data;
};

export const unassignTeacher = async (classId: number, assignmentId: number): Promise<void> => {
  await api.delete(`/classes/${classId}/teachers/${assignmentId}`);
};
