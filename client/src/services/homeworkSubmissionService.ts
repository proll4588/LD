
import api from './api';

export interface CreateSubmissionPayload {
  homework_id: number;
  content?: string;
  attachment_url?: string;
}

export const createOrUpdateSubmission = async (payload: CreateSubmissionPayload) => {
  const response = await api.post('/homework-submissions', payload);
  return response.data;
};

export const getSubmissionsForHomework = async (homeworkId: number) => {
  const response = await api.get(`/homework-submissions/homework/${homeworkId}`);
  return response.data;
};
