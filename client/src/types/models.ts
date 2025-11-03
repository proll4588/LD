export const Role = {
    student: "student",
    parent: "parent",
    teacher: "teacher",
    admin: "admin",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export interface StudentClassEnrollment {
    student_id: number;
    class_id: number;
    class?: Class;
}

export interface User {
    id: number;
    role: Role;
    login?: string | null;
    first_name: string;
    last_name: string;
    middle_name?: string;
    email?: string | null;
    phone_number?: string;
    is_activated: boolean;
    activation_token?: string | null;
    activation_token_expires_at?: string | null;
    created_at: string;
    updated_at: string;
    student_enrollments?: StudentClassEnrollment[]; // For students
}

export interface Subject {
    id: number;
    name: string;
}

export interface AcademicYear {
    id: number;
    year_name: string;
    start_date: string;
    end_date: string;
}

export interface Class {
    id: number;
    name: string;
    academic_year_id: number;
    academic_year?: AcademicYear; // Add this
    main_teacher_id: number;
    main_teacher?: User; // Add this
    max_lessons_per_day?: number;
    grading_mode?: PeriodType;
    periods?: ClassPeriod[];
}

export type PeriodType = 'quarter' | 'semester';

export interface ClassPeriod {
    id: number;
    class_id: number;
    period_type: PeriodType;
    index: number; // 1..4 для четвертей, 1..2 для полугодий
    start_date: string;
    end_date: string;
}

export interface TeacherSubjectAssignment {
    id: number;
    teacher_id: number;
    class_id: number;
    subject_id: number;
    teacher: User;
    class: Class;
    subject: Subject;
}

export interface Schedule {
    id: number;
    assignment_id: number;
    lesson_date: string;
    lesson_number: number;
    room_number?: string;
    lesson_topic?: string;
    assignment: TeacherSubjectAssignment;
    homework: Homework[]; // Include homework for schedule view
    attendance?: Attendance[]; // Attendance records for this lesson
}

export interface Homework {
    id: number;
    schedule_id: number;
    description: string;
    next_lesson_schedule_id?: number | null;
    attachment_url?: string;
    created_at: string;
    schedule: Schedule;
    next_lesson_schedule?: Schedule;
}

export interface Grade {
    id: number;
    student_id: number;
    subject_id: number;
    teacher_id: number;
    grade: string;
    grade_type: "homework" | "classwork" | "test" | "term" | "final";
    date: string;
    comment?: string;
    created_at: string;
    // Optional related entities for enriched API responses
    subject?: Subject;
    teacher?: User;
}

export const AttendanceStatus = {
    present: "present",
    absent: "absent",
    late: "late",
} as const;

export type AttendanceStatus =
    (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export interface Attendance {
    id: number;
    student_id: number;
    schedule_id: number;
    status: AttendanceStatus;
    reason?: string;
    // Optional relation when API includes schedule details
    schedule?: Schedule;
}

export interface HomeworkSubmission {
    id: number;
    homework_id: number;
    student_id: number;
    submission_date: string;
    content?: string;
    attachment_url?: string;
    student: User; // Include student details
}

export interface Announcement {
    id: number;
    author_id: number;
    title: string;
    content: string;
    target_class_id?: number | null;
    created_at: string;
    author: User; // Include author details
    target_class?: Class; // Include target class details
}
