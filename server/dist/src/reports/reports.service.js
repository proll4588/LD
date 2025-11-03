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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStudentGradesReport(studentId, subjectId, academicYearId) {
        const student = await this.prisma.user.findUnique({
            where: { id: studentId },
            select: { id: true, first_name: true, last_name: true, middle_name: true, role: true },
        });
        if (!student || student.role !== client_1.Role.student) {
            throw new common_1.NotFoundException(`Student with ID ${studentId} not found or is not a student.`);
        }
        const whereClause = { student_id: studentId };
        if (subjectId) {
            whereClause.subject_id = subjectId;
        }
        const grades = await this.prisma.grade.findMany({
            where: whereClause,
            include: {
                subject: { select: { name: true } },
                teacher: { select: { first_name: true, last_name: true, middle_name: true } },
            },
            orderBy: { date: 'asc' },
        });
        let filteredGrades = grades;
        if (academicYearId) {
            const classesInYear = await this.prisma.class.findMany({
                where: { academic_year_id: academicYearId },
                select: { id: true },
            });
            const classIdsInYear = classesInYear.map(c => c.id);
            const studentEnrollmentsInYear = await this.prisma.studentClassEnrollment.findMany({
                where: { student_id: studentId, class_id: { in: classIdsInYear } },
                select: { class_id: true },
            });
            const studentClassIds = studentEnrollmentsInYear.map(e => e.class_id);
            const academicYear = await this.prisma.academicYear.findUnique({
                where: { id: academicYearId },
            });
            if (!academicYear) {
                throw new common_1.BadRequestException(`Academic year with ID ${academicYearId} not found.`);
            }
            filteredGrades = grades.filter(grade => {
                const gradeDate = new Date(grade.date);
                return gradeDate >= academicYear.start_date && gradeDate <= academicYear.end_date;
            });
        }
        return {
            student: { ...student, role: undefined },
            grades: filteredGrades.map(grade => ({
                id: grade.id,
                date: grade.date.toISOString().split('T')[0],
                subject: grade.subject.name,
                grade: grade.grade,
                grade_type: grade.grade_type,
                teacher: `${grade.teacher.last_name} ${grade.teacher.first_name}`,
                comment: grade.comment,
            })),
        };
    }
    async getStudentAttendanceReport(studentId, startDate, endDate) {
        const student = await this.prisma.user.findUnique({
            where: { id: studentId },
            select: { id: true, first_name: true, last_name: true, middle_name: true, role: true },
        });
        if (!student || student.role !== client_1.Role.student) {
            throw new common_1.NotFoundException(`Student with ID ${studentId} not found or is not a student.`);
        }
        const whereClause = { student_id: studentId };
        if (startDate && endDate) {
            whereClause.schedule = {
                lesson_date: {
                    gte: startDate,
                    lte: endDate,
                },
            };
        }
        else if (startDate) {
            whereClause.schedule = {
                lesson_date: {
                    gte: startDate,
                },
            };
        }
        else if (endDate) {
            whereClause.schedule = {
                lesson_date: {
                    lte: endDate,
                },
            };
        }
        const attendanceRecords = await this.prisma.attendance.findMany({
            where: whereClause,
            include: {
                schedule: {
                    include: {
                        assignment: {
                            include: {
                                subject: { select: { name: true } },
                                class: { select: { name: true } },
                                teacher: { select: { first_name: true, last_name: true } },
                            },
                        },
                    },
                },
            },
            orderBy: { schedule: { lesson_date: 'asc' } },
        });
        return {
            student: { ...student, role: undefined },
            attendance: attendanceRecords.map(record => ({
                id: record.id,
                date: record.schedule.lesson_date.toISOString().split('T')[0],
                lesson_number: record.schedule.lesson_number,
                class: record.schedule.assignment.class.name,
                subject: record.schedule.assignment.subject.name,
                teacher: `${record.schedule.assignment.teacher.last_name} ${record.schedule.assignment.teacher.first_name}`,
                status: record.status,
                reason: record.reason,
            })),
        };
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map