import api from "./api";
import type { Grade } from "../types/models";

export interface CreateGradePayload {
    student_id: number;
    subject_id: number;
    grade: string;
    grade_type: 'classwork' | 'test' | 'term' | 'final';
    date: string; // Add date, it is required by the backend
    comment?: string;
}

export interface CreateHomeworkGradePayload {
    homeworkSubmissionId: number;
    grade: string;
    comment?: string;
}

export const createGrade = async (payload: CreateGradePayload): Promise<Grade> => {
    const response = await api.post<Grade>("/grades", payload);
    return response.data;
};

export const createOrUpdateHomeworkGrade = async (
    payload: CreateHomeworkGradePayload
): Promise<Grade> => {
    const response = await api.post<Grade>("/grades/homework-submission", payload);
    return response.data;
};
