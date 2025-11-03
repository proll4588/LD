"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GradesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const homework_submissions_service_1 = require("../homework-submissions/homework-submissions.service");
const homework_service_1 = require("../homework/homework.service");
const client_1 = require("@prisma/client");
let GradesService = class GradesService {
    prisma;
    homeworkSubmissionsService;
    homeworkService;
    constructor(prisma, homeworkSubmissionsService, homeworkService) {
        this.prisma = prisma;
        this.homeworkSubmissionsService = homeworkSubmissionsService;
        this.homeworkService = homeworkService;
    }
    async create(createGradeDto) {
        const { date, student_id, subject_id, teacher_id, grade_type, schedule_id, ...rest } = createGradeDto;
        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
            throw new common_1.BadRequestException('Invalid date');
        }
        const existingGradeWhere = {
            student_id,
            subject_id,
            grade_type,
        };
        if (schedule_id) {
            existingGradeWhere.schedule_id = schedule_id;
        }
        else {
            const startOfDay = new Date(parsedDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(parsedDate);
            endOfDay.setHours(23, 59, 59, 999);
            existingGradeWhere.date = {
                gte: startOfDay,
                lte: endOfDay,
            };
        }
        const existingGrade = await this.prisma.grade.findFirst({
            where: existingGradeWhere,
        });
        if (existingGrade) {
            return this.prisma.grade.update({
                where: { id: existingGrade.id },
                data: {
                    grade: rest.grade,
                    comment: rest.comment ?? null,
                    teacher_id,
                },
            });
        }
        const studentEnrollments = await this.prisma.studentClassEnrollment.findMany({
            where: { student_id },
        });
        if (studentEnrollments.length === 0)
            throw new common_1.BadRequestException('Student is not enrolled in any class');
        const classIds = studentEnrollments.map((e) => e.class_id);
        const assignment = await this.prisma.teacherSubjectAssignment.findFirst({
            where: { teacher_id, subject_id, class_id: { in: classIds } },
            select: { class_id: true },
        });
        if (!assignment)
            throw new common_1.BadRequestException('No matching teacher-subject assignment for this class');
        const classId = assignment.class_id;
        const cls = await this.prisma.class.findUnique({
            where: { id: classId },
            include: { academic_year: true, periods: true },
        });
        if (!cls)
            throw new common_1.BadRequestException('Class not found');
        const inYear = parsedDate >= cls.academic_year?.start_date &&
            parsedDate <= cls.academic_year?.end_date;
        if (!inYear)
            throw new common_1.BadRequestException('Date is out of academic year range');
        const periods = cls.periods ?? [];
        const containsInAny = periods.some((p) => parsedDate >= p.start_date &&
            parsedDate <= p.end_date);
        if (!containsInAny)
            throw new common_1.BadRequestException('Date is outside configured periods for this class');
        if (grade_type === 'term') {
            const activeType = cls.grading_mode ?? undefined;
            const p = periods.find((p) => (!activeType || p.period_type === activeType) &&
                parsedDate >= p.start_date &&
                parsedDate <= p.end_date);
            if (!p)
                throw new common_1.BadRequestException('Term grade must be within a configured period');
            const existingTerm = await this.prisma.grade.findFirst({
                where: {
                    student_id,
                    subject_id,
                    grade_type: client_1.GradeType.term,
                    date: {
                        gte: p.start_date,
                        lte: p.end_date,
                    },
                },
            });
            if (existingTerm) {
                throw new common_1.BadRequestException('Term grade already exists for this period');
            }
        }
        let finalGradeValue;
        if (grade_type === 'final') {
            if (!inYear)
                throw new common_1.BadRequestException('Final grade must be within academic year');
            const activeType = cls.grading_mode ?? undefined;
            const modePeriods = activeType
                ? periods.filter((p) => p.period_type === activeType)
                : periods;
            if (!modePeriods.length)
                throw new common_1.BadRequestException('No periods configured to compute final');
            const [minStart, maxEnd] = [
                modePeriods.reduce((m, p) => (p.start_date < m ? p.start_date : m), modePeriods[0].start_date),
                modePeriods.reduce((m, p) => (p.end_date > m ? p.end_date : m), modePeriods[0].end_date),
            ];
            const termGrades = await this.prisma.grade.findMany({
                where: {
                    student_id,
                    subject_id,
                    grade_type: client_1.GradeType.term,
                    date: {
                        gte: minStart,
                        lte: maxEnd,
                    },
                },
                orderBy: { date: 'asc' },
            });
            if (!termGrades.length) {
                throw new common_1.BadRequestException('Cannot set final grade without term grades');
            }
            const nums = termGrades
                .map((g) => Number(g.grade))
                .filter((n) => Number.isFinite(n));
            if (!nums.length) {
                throw new common_1.BadRequestException('Term grades are not numeric, cannot compute final');
            }
            const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
            finalGradeValue = String(Math.round(avg));
        }
        let scheduleDate = null;
        if (schedule_id) {
            const sched = await this.prisma.schedule.findUnique({
                where: { id: schedule_id },
                include: { assignment: true },
            });
            if (!sched)
                throw new common_1.BadRequestException('Schedule not found');
            if (sched.assignment.teacher_id !== teacher_id)
                throw new common_1.BadRequestException('Teacher does not own this lesson');
            if (sched.assignment.subject_id !== subject_id)
                throw new common_1.BadRequestException('Subject does not match lesson');
            scheduleDate = sched.lesson_date;
        }
        return this.prisma.grade.create({
            data: {
                student_id,
                subject_id,
                teacher_id,
                grade: grade_type === 'final' && finalGradeValue
                    ? finalGradeValue
                    : rest.grade,
                grade_type,
                comment: rest.comment ?? null,
                date: scheduleDate ?? parsedDate,
                schedule_id: schedule_id ?? null,
            },
        });
    }
    async getGradebook(classId, startDate, endDate, subjectId, teacherId) {
        let start;
        let end;
        if (startDate && endDate) {
            start = new Date(startDate);
            end = new Date(endDate);
        }
        else {
            const cls = await this.prisma.class.findUnique({
                where: { id: classId },
                include: { academic_year: true },
            });
            if (cls?.academic_year) {
                start = new Date(cls.academic_year.start_date);
                end = new Date(cls.academic_year.end_date);
            }
            else {
                const now = new Date();
                const y = now.getFullYear();
                start = new Date(y, 8, 1);
                end = new Date(y + 1, 6, 1);
            }
        }
        const enrollments = await this.prisma.studentClassEnrollment.findMany({
            where: { class_id: classId },
            include: { student: true },
            orderBy: { student_id: 'asc' },
        });
        const students = enrollments.map((e) => e.student);
        const realSchedules = await this.prisma.schedule.findMany({
            where: {
                lesson_date: { gte: start, lte: end },
                assignment: {
                    class_id: classId,
                    ...(subjectId ? { subject_id: subjectId } : {}),
                    ...(teacherId ? { teacher_id: teacherId } : {}),
                },
            },
            select: {
                id: true,
                lesson_date: true,
                lesson_number: true,
                assignment_id: true,
                assignment: {
                    select: { subject_id: true, subject: { select: { name: true } } },
                },
            },
            orderBy: [{ lesson_date: 'asc' }, { lesson_number: 'asc' }],
        });
        const dayKey = (d) => {
            const local = new Date(d);
            const y = local.getFullYear();
            const m = String(local.getMonth() + 1).padStart(2, '0');
            const day = String(local.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };
        const usedKeys = new Set();
        const columns = [];
        for (const s of realSchedules) {
            const key = `${dayKey(s.lesson_date)}_${s.lesson_number}_${s.assignment.subject_id}`;
            if (usedKeys.has(key))
                continue;
            usedKeys.add(key);
            columns.push({
                scheduleId: s.id,
                date: s.lesson_date,
                dateKey: dayKey(s.lesson_date),
                lesson_number: s.lesson_number,
                subject_id: s.assignment.subject_id,
                subject_name: s.assignment.subject?.name ?? undefined,
            });
        }
        const templates = await this.prisma.scheduleTemplate.findMany({
            where: {
                class_id: classId,
                ...(subjectId ? { assignment: { subject_id: subjectId } } : {}),
                ...(teacherId ? { assignment: { teacher_id: teacherId } } : {}),
            },
            include: {
                assignment: {
                    select: { subject_id: true, subject: { select: { name: true } } },
                },
            },
            orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
        });
        const iterStart = new Date(start);
        iterStart.setHours(0, 0, 0, 0);
        const iterEnd = new Date(end);
        iterEnd.setHours(23, 59, 59, 999);
        const normalizeToDayKey = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const startNorm = normalizeToDayKey(iterStart);
        const getFirstDateForTemplate = (base, templateDay) => {
            const jsBase = base.getDay();
            const baseTemplateDay = jsBase === 0 ? 7 : jsBase;
            let diff = templateDay - baseTemplateDay;
            if (diff < 0)
                diff += 7;
            const first = new Date(base);
            first.setDate(first.getDate() + diff);
            first.setHours(0, 0, 0, 0);
            return first;
        };
        for (const t of templates) {
            let d = getFirstDateForTemplate(startNorm, t.day_of_week);
            while (d <= iterEnd) {
                const dateStr = dayKey(d);
                const key = `${dateStr}_${t.lesson_number}_${t.assignment.subject_id}`;
                if (!usedKeys.has(key)) {
                    usedKeys.add(key);
                    columns.push({
                        scheduleId: 0,
                        date: new Date(d),
                        dateKey: dateStr,
                        lesson_number: t.lesson_number,
                        subject_id: t.assignment.subject_id,
                        subject_name: t.assignment.subject?.name ?? undefined,
                    });
                }
                const next = new Date(d);
                next.setDate(next.getDate() + 7);
                next.setHours(0, 0, 0, 0);
                d = next;
            }
        }
        columns.sort((a, b) => a.date.getTime() - b.date.getTime() ||
            a.lesson_number - b.lesson_number);
        if (columns.length === 0 && templates.length > 0) {
            const fallbackEnd = new Date(startNorm);
            fallbackEnd.setDate(fallbackEnd.getDate() + 7 * 8);
            for (const t of templates) {
                let d = getFirstDateForTemplate(startNorm, t.day_of_week);
                while (d <= fallbackEnd && d <= iterEnd) {
                    const dateStr = dayKey(d);
                    const key = `${dateStr}_${t.lesson_number}_${t.assignment.subject_id}`;
                    if (!usedKeys.has(key)) {
                        usedKeys.add(key);
                        columns.push({
                            scheduleId: 0,
                            date: new Date(d),
                            dateKey: dateStr,
                            lesson_number: t.lesson_number,
                            subject_id: t.assignment.subject_id,
                        });
                    }
                    const next = new Date(d);
                    next.setDate(next.getDate() + 7);
                    next.setHours(0, 0, 0, 0);
                    d = next;
                }
            }
            columns.sort((a, b) => a.date.getTime() - b.date.getTime() ||
                a.lesson_number - b.lesson_number);
        }
        const grades = await this.prisma.grade.findMany({
            where: {
                student_id: { in: students.map((s) => s.id) },
                date: { gte: start, lte: end },
                ...(subjectId ? { subject_id: subjectId } : {}),
            },
            include: {
                schedule: {
                    select: {
                        id: true,
                        lesson_number: true,
                        lesson_date: true,
                    },
                },
            },
            orderBy: { date: 'asc' },
        });
        const grid = {};
        const commentsMap = {};
        students.forEach((st) => (grid[st.id] = {}));
        students.forEach((st) => (commentsMap[st.id] = {}));
        for (const g of grades) {
            const dateObj = new Date(g.date);
            const dk = dayKey(dateObj);
            const gradeWithSchedule = g;
            let ln = gradeWithSchedule.schedule?.lesson_number;
            if (!ln) {
                const col = columns.find((c) => c.dateKey === dk && c.subject_id === g.subject_id);
                ln = col?.lesson_number ?? 1;
            }
            const key = `${dk}_${ln}`;
            grid[g.student_id][key] = g.grade;
            const gc = g.comment;
            if (gc) {
                commentsMap[g.student_id][key] = gc;
            }
        }
        const parseParts = (val) => {
            return val
                .split('/')
                .map((p) => p.trim())
                .map((p) => Number(p))
                .filter((n) => Number.isFinite(n) && n > 0);
        };
        const averages = {};
        for (const st of students) {
            const vals = [];
            const row = grid[st.id] || {};
            Object.values(row).forEach((v) => {
                vals.push(...parseParts(v));
            });
            if (vals.length) {
                averages[st.id] = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
            }
            else {
                averages[st.id] = 0;
            }
        }
        return { students, columns, grid, comments: commentsMap, averages };
    }
    async getPeriods(classId) {
        const cls = await this.prisma.class.findUnique({
            where: { id: classId },
            include: { academic_year: true, periods: true },
        });
        if (!cls)
            throw new common_1.NotFoundException('Class not found');
        const mk = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const quarters = (cls.periods || [])
            .filter((p) => p.period_type === 'quarter')
            .sort((a, b) => a.index - b.index)
            .map((p) => ({
            id: `Q${p.index}`,
            name: `${p.index} четверть`,
            startDate: mk(p.start_date),
            endDate: mk(p.end_date),
        }));
        const semesters = (cls.periods || [])
            .filter((p) => p.period_type === 'semester')
            .sort((a, b) => a.index - b.index)
            .map((p) => ({
            id: `S${p.index}`,
            name: `${p.index} полугодие`,
            startDate: mk(p.start_date),
            endDate: mk(p.end_date),
        }));
        const year = cls.academic_year
            ? {
                id: 'Y',
                name: 'Год',
                startDate: mk(cls.academic_year.start_date),
                endDate: mk(cls.academic_year.end_date),
            }
            : (() => {
                const now = new Date();
                const baseYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
                const start = new Date(baseYear, 8, 1);
                const end = new Date(baseYear + 1, 6, 1);
                return {
                    id: 'Y',
                    name: 'Год',
                    startDate: mk(start),
                    endDate: mk(end),
                };
            })();
        return { quarters, semesters, year };
    }
    findAll() {
        return this.prisma.grade.findMany({
            include: {
                student: true,
                subject: true,
                teacher: true,
            },
        });
    }
    findOne(id) {
        return this.prisma.grade.findUnique({
            where: { id },
            include: {
                student: true,
                subject: true,
                teacher: true,
            },
        });
    }
    update(id, updateGradeDto) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.grade.findUnique({ where: { id } });
            if (!existing)
                throw new common_1.NotFoundException('Grade not found');
            const next = { ...existing, ...updateGradeDto };
            const parsedDate = new Date(next.date ?? existing.date);
            if (Number.isNaN(parsedDate.getTime())) {
                throw new common_1.BadRequestException('Invalid date');
            }
            const studentEnrollments = await tx.studentClassEnrollment.findMany({
                where: { student_id: next.student_id ?? existing.student_id },
            });
            if (studentEnrollments.length === 0)
                throw new common_1.BadRequestException('Student is not enrolled in any class');
            const classIds = studentEnrollments.map((e) => e.class_id);
            const assignment = await tx.teacherSubjectAssignment.findFirst({
                where: {
                    teacher_id: next.teacher_id ?? existing.teacher_id,
                    subject_id: next.subject_id ?? existing.subject_id,
                    class_id: { in: classIds },
                },
                select: { class_id: true },
            });
            if (!assignment)
                throw new common_1.BadRequestException('No matching teacher-subject assignment for this class');
            const classId = assignment.class_id;
            const cls = await tx.class.findUnique({
                where: { id: classId },
                include: { academic_year: true, periods: true },
            });
            if (!cls)
                throw new common_1.BadRequestException('Class not found');
            const inYear = parsedDate >= cls.academic_year?.start_date &&
                parsedDate <= cls.academic_year?.end_date;
            if (!inYear)
                throw new common_1.BadRequestException('Date is out of academic year range');
            const periods = cls.periods ?? [];
            const containsInAny = periods.some((p) => parsedDate >= p.start_date &&
                parsedDate <= p.end_date);
            if (!containsInAny)
                throw new common_1.BadRequestException('Date is outside configured periods for this class');
            if ((next.grade_type ?? existing.grade_type) === 'term') {
                const activeType = cls.grading_mode ?? undefined;
                const p = periods.find((p) => (!activeType || p.period_type === activeType) &&
                    parsedDate >= p.start_date &&
                    parsedDate <= p.end_date);
                if (!p)
                    throw new common_1.BadRequestException('Term grade must be within a configured period');
                const existingTerm = await tx.grade.findFirst({
                    where: {
                        id: { not: id },
                        student_id: next.student_id ?? existing.student_id,
                        subject_id: next.subject_id ?? existing.subject_id,
                        grade_type: client_1.GradeType.term,
                        date: {
                            gte: p.start_date,
                            lte: p.end_date,
                        },
                    },
                });
                if (existingTerm) {
                    throw new common_1.BadRequestException('Term grade already exists for this period');
                }
            }
            return tx.grade.update({ where: { id }, data: updateGradeDto });
        });
    }
    remove(id) {
        return this.prisma.grade.delete({ where: { id } });
    }
    async getStudentGradebook(studentId, startDate, endDate) {
        const enrollments = await this.prisma.studentClassEnrollment.findMany({
            where: { student_id: studentId },
            include: {
                class: {
                    include: {
                        academic_year: true,
                        teacher_assignments: {
                            include: {
                                subject: true,
                            },
                        },
                    },
                },
            },
        });
        if (enrollments.length === 0) {
            return { subjects: [], columns: [], grid: {}, averages: {} };
        }
        const subjectsMap = new Map();
        enrollments.forEach((enrollment) => {
            enrollment.class.teacher_assignments.forEach((assignment) => {
                if (!subjectsMap.has(assignment.subject.id)) {
                    subjectsMap.set(assignment.subject.id, {
                        id: assignment.subject.id,
                        name: assignment.subject.name,
                    });
                }
            });
        });
        const subjects = Array.from(subjectsMap.values());
        let start;
        let end;
        if (startDate && endDate) {
            start = new Date(startDate);
            end = new Date(endDate);
        }
        else {
            const cls = enrollments[0].class;
            if (cls.academic_year) {
                start = cls.academic_year.start_date;
                end = cls.academic_year.end_date;
            }
            else {
                const now = new Date();
                const baseYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
                start = new Date(baseYear, 8, 1);
                end = new Date(baseYear + 1, 5, 30);
            }
        }
        const grades = await this.prisma.grade.findMany({
            where: {
                student_id: studentId,
                date: { gte: start, lte: end },
            },
            include: {
                subject: true,
            },
            orderBy: { date: 'asc' },
        });
        const datesSet = new Set();
        const dayKey = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        grades.forEach((g) => {
            datesSet.add(dayKey(g.date));
        });
        const columns = Array.from(datesSet)
            .sort()
            .map((dateStr) => ({
            date: dateStr,
            displayDate: new Date(dateStr).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
            }),
        }));
        const grid = {};
        const commentsMap = {};
        subjects.forEach((subject) => {
            grid[subject.id] = {};
            commentsMap[subject.id] = {};
        });
        grades.forEach((g) => {
            const dk = dayKey(g.date);
            const subjectId = g.subject_id;
            if (grid[subjectId][dk]) {
                grid[subjectId][dk] += `/${g.grade}`;
            }
            else {
                grid[subjectId][dk] = g.grade;
            }
            const gc = g.comment;
            if (gc) {
                if (commentsMap[subjectId][dk]) {
                    commentsMap[subjectId][dk] += `; ${gc}`;
                }
                else {
                    commentsMap[subjectId][dk] = gc;
                }
            }
        });
        const parseParts = (val) => {
            return val
                .split('/')
                .map((p) => p.trim())
                .map((p) => Number(p))
                .filter((n) => Number.isFinite(n) && n > 0);
        };
        const averages = {};
        subjects.forEach((subject) => {
            const vals = [];
            const row = grid[subject.id] || {};
            Object.values(row).forEach((v) => {
                vals.push(...parseParts(v));
            });
            if (vals.length) {
                averages[subject.id] = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
            }
            else {
                averages[subject.id] = 0;
            }
        });
        return { subjects, columns, grid, comments: commentsMap, averages };
    }
    async createOrUpdateHomeworkGrade(homeworkSubmissionId, teacherId, gradeValue, comment) {
        const submission = await this.prisma.homeworkSubmission.findUnique({
            where: { id: homeworkSubmissionId },
            include: {
                homework: { include: { schedule: { include: { assignment: true } } } },
            },
        });
        if (!submission) {
            throw new common_1.NotFoundException(`Homework submission with ID ${homeworkSubmissionId} not found.`);
        }
        const studentId = submission.student_id;
        const subjectId = submission.homework.schedule.assignment.subject_id;
        const existingGrade = await this.prisma.grade.findFirst({
            where: {
                student_id: studentId,
                subject_id: subjectId,
                teacher_id: teacherId,
                grade_type: client_1.GradeType.homework,
            },
            orderBy: { created_at: 'desc' },
        });
        const gradeData = {
            student_id: studentId,
            subject_id: subjectId,
            teacher_id: teacherId,
            grade: gradeValue,
            grade_type: client_1.GradeType.homework,
            date: new Date(),
            comment: comment || null,
        };
        if (existingGrade) {
            return this.prisma.grade.update({
                where: { id: existingGrade.id },
                data: gradeData,
            });
        }
        else {
            return this.prisma.grade.create({
                data: gradeData,
            });
        }
    }
};
exports.GradesService = GradesService;
exports.GradesService = GradesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        homework_submissions_service_1.HomeworkSubmissionsService,
        homework_service_1.HomeworkService])
], GradesService);
//# sourceMappingURL=grades.service.js.map