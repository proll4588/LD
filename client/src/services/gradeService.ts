import api from "./api";
import type { Grade } from "../types/models";

export interface GradebookColumn {
    scheduleId: number;
    date: string;
    dateKey: string;
    lesson_number: number;
    subject_id: number;
    subject_name?: string;
}

export interface GradebookStudent {
    id: number;
    first_name: string;
    last_name: string;
    middle_name?: string;
    login: string;
}

export interface GradebookResponse {
    students: GradebookStudent[];
    columns: GradebookColumn[];
    grid: Record<number, Record<string, string>>;
    comments?: Record<number, Record<string, string>>;
    averages?: Record<number, number>;
}

export interface PeriodsResponse {
    quarters: Array<{
        id: string;
        name: string;
        startDate: string;
        endDate: string;
    }>;
    semesters: Array<{
        id: string;
        name: string;
        startDate: string;
        endDate: string;
    }>;
    year: { id: string; name: string; startDate: string; endDate: string };
}

export interface SaveGradePayload {
    student_id: number;
    subject_id: number;
    teacher_id: number;
    grade: string; // supports 5/3
    grade_type: "classwork" | "homework" | "test" | "term" | "final";
    date: string; // ISO date string (YYYY-MM-DD)
    comment?: string;
    schedule_id?: number;
}

export const getGradebook = async (
    classId: number,
    startDate?: string,
    endDate?: string,
    subjectId?: number,
    teacherId?: number
): Promise<GradebookResponse> => {
    const params = new URLSearchParams({ classId: String(classId) });
    if (startDate && endDate) {
        params.set("startDate", startDate);
        params.set("endDate", endDate);
    }
    if (subjectId) {
        params.set("subjectId", String(subjectId));
    }
    if (teacherId) {
        params.set("teacherId", String(teacherId));
    }
    const res = await api.get<GradebookResponse>(
        `/grades/gradebook?${params.toString()}`
    );
    return res.data;
};

export const getPeriods = async (classId: number): Promise<PeriodsResponse> => {
    const params = new URLSearchParams({ classId: String(classId) });
    const res = await api.get<PeriodsResponse>(
        `/grades/periods?${params.toString()}`
    );
    return res.data;
};

export const saveGrade = async (payload: SaveGradePayload) => {
    await api.post(`/grades`, payload);
};

// (imports consolidated at top)

export interface CreateGradePayload {
    student_id: number;
    subject_id: number;
    grade: string;
    grade_type: "classwork" | "test" | "term" | "final";
    date: string; // Add date, it is required by the backend
    comment?: string;
}

export interface CreateHomeworkGradePayload {
    homeworkSubmissionId: number;
    grade: string;
    comment?: string;
}

export const createGrade = async (
    payload: CreateGradePayload
): Promise<Grade> => {
    const response = await api.post<Grade>("/grades", payload);
    return response.data;
};

export const createOrUpdateHomeworkGrade = async (
    payload: CreateHomeworkGradePayload
): Promise<Grade> => {
    const response = await api.post<Grade>(
        "/grades/homework-submission",
        payload
    );
    return response.data;
};

export interface StudentGradebookColumn {
    date: string;
    displayDate: string;
}

export interface StudentGradebookSubject {
    id: number;
    name: string;
}

export interface StudentGradebookResponse {
    subjects: StudentGradebookSubject[];
    columns: StudentGradebookColumn[];
    grid: Record<number, Record<string, string>>;
    comments?: Record<number, Record<string, string>>;
    averages: Record<number, number>;
}

export const getStudentGradebook = async (
    studentId: number,
    startDate?: string,
    endDate?: string
): Promise<StudentGradebookResponse> => {
    const params = new URLSearchParams({ studentId: String(studentId) });
    if (startDate && endDate) {
        params.set("startDate", startDate);
        params.set("endDate", endDate);
    }
    const res = await api.get<StudentGradebookResponse>(
        `/grades/student-gradebook?${params.toString()}`
    );
    return res.data;
};
