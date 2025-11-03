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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ClassesService = class ClassesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createClassDto) {
        const { periods, grading_mode, ...rest } = createClassDto;
        return this.prisma.$transaction(async (tx) => {
            const cls = await tx.class.create({ data: { ...rest, grading_mode } });
            if (Array.isArray(periods) && periods.length > 0) {
                const ay = await tx.academicYear.findUnique({
                    where: { id: cls.academic_year_id },
                });
                const sorted = [...periods].sort((a, b) => a.index - b.index);
                for (let i = 0; i < sorted.length; i++) {
                    const p = sorted[i];
                    const startDate = new Date(p.start_date);
                    let endDate;
                    if (i < sorted.length - 1) {
                        const nextStart = new Date(sorted[i + 1].start_date);
                        endDate = new Date(nextStart);
                        endDate.setDate(endDate.getDate() - 1);
                    }
                    else {
                        endDate = ay
                            ? new Date(ay.end_date)
                            : new Date(startDate);
                    }
                    await tx.classPeriod.create({
                        data: {
                            class_id: cls.id,
                            period_type: p.period_type,
                            index: p.index,
                            start_date: startDate,
                            end_date: endDate,
                        },
                    });
                }
            }
            return cls;
        });
    }
    findAll() {
        return this.prisma.class.findMany({
            include: {
                main_teacher: true,
                academic_year: true,
                periods: true,
            },
        });
    }
    findOne(id) {
        return this.prisma.class.findUnique({
            where: { id },
            include: {
                main_teacher: true,
                academic_year: true,
                periods: true,
            },
        });
    }
    async update(id, updateClassDto) {
        const { periods, grading_mode, ...rest } = updateClassDto;
        return this.prisma.$transaction(async (tx) => {
            const cls = await tx.class.update({
                where: { id },
                data: { ...rest, grading_mode },
            });
            if (Array.isArray(periods)) {
                await tx.classPeriod.deleteMany({ where: { class_id: id } });
                const ay = await tx.academicYear.findUnique({
                    where: { id: cls.academic_year_id },
                });
                const sorted = [...periods].sort((a, b) => a.index - b.index);
                for (let i = 0; i < sorted.length; i++) {
                    const p = sorted[i];
                    const startDate = new Date(p.start_date);
                    let endDate;
                    if (i < sorted.length - 1) {
                        const nextStart = new Date(sorted[i + 1].start_date);
                        endDate = new Date(nextStart);
                        endDate.setDate(endDate.getDate() - 1);
                    }
                    else {
                        endDate = ay
                            ? new Date(ay.end_date)
                            : new Date(startDate);
                    }
                    await tx.classPeriod.create({
                        data: {
                            class_id: id,
                            period_type: p.period_type,
                            index: p.index,
                            start_date: startDate,
                            end_date: endDate,
                        },
                    });
                }
            }
            return cls;
        });
    }
    remove(id) {
        return this.prisma.class.delete({ where: { id } });
    }
    async enrollStudent(classId, studentId) {
        const [classExists, student] = await Promise.all([
            this.prisma.class.findUnique({ where: { id: classId } }),
            this.prisma.user.findUnique({ where: { id: studentId } }),
        ]);
        if (!classExists) {
            throw new common_1.NotFoundException('Class not found');
        }
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        if (student.role !== client_1.Role.student) {
            throw new common_1.ConflictException('User is not a student');
        }
        try {
            return await this.prisma.studentClassEnrollment.create({
                data: {
                    class_id: classId,
                    student_id: studentId,
                },
            });
        }
        catch (error) {
            if (error.code === 'P2002') {
                throw new common_1.ConflictException('Student is already enrolled in this class');
            }
            if (error.code === 'P2003') {
                throw new common_1.ConflictException('Invalid class or student reference');
            }
            throw error;
        }
    }
    assignTeacher(classId, teacherId, subjectId) {
        return this.prisma.teacherSubjectAssignment.create({
            data: {
                class_id: classId,
                teacher_id: teacherId,
                subject_id: subjectId,
            },
        });
    }
    async getEnrolledStudents(classId) {
        const enrollments = await this.prisma.studentClassEnrollment.findMany({
            where: { class_id: classId },
            include: { student: true },
        });
        return enrollments
            .map((enrollment) => enrollment.student)
            .filter((student) => student !== null && student !== undefined);
    }
    unenrollStudent(classId, studentId) {
        return this.prisma.studentClassEnrollment.delete({
            where: {
                student_id_class_id: {
                    student_id: studentId,
                    class_id: classId,
                },
            },
        });
    }
    getAssignedTeachers(classId) {
        return this.prisma.teacherSubjectAssignment.findMany({
            where: { class_id: classId },
            include: { teacher: true, subject: true },
        });
    }
    unassignTeacher(assignmentId) {
        return this.prisma.teacherSubjectAssignment.delete({
            where: { id: assignmentId },
        });
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClassesService);
//# sourceMappingURL=classes.service.js.map