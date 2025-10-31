import api from './api';
import type { HomeworkSubmission } from '../types/models';

export interface CreateSubmissionPayload {
  homework_id: number;
  content?: string;
  attachment_url?: string;
}

export const createOrUpdateSubmission = async (payload: CreateSubmissionPayload): Promise<HomeworkSubmission> => {
  const response = await api.post<HomeworkSubmission>('/homework-submissions', payload);
  return response.data;
};

export const getSubmissionsForHomework = async (homeworkId: number): Promise<HomeworkSubmission[]> => {
  const response = await api.get<HomeworkSubmission[]>(`/homework-submissions/homework/${homeworkId}`);
  return response.data;
};
