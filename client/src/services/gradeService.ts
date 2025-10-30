import api from "./api";
import type { Grade } from "../types/models";

export interface CreateGradePayload {
    student_id: number;
    subject_id: number;
    teacher_id: number;
    grade: string;
    grade_type: Grade;
    comment?: string;
}

export interface CreateHomeworkGradePayload {
    homeworkSubmissionId: number;
    gradeValue: string;
    comment?: string;
}

export const createGrade = async (payload: CreateGradePayload) => {
    const response = await api.post("/grades", payload);
    return response.data;
};

export const createOrUpdateHomeworkGrade = async (
    payload: CreateHomeworkGradePayload
) => {
    const response = await api.post("/grades/homework-submission", payload);
    return response.data;
};
