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
    create(createGradeDto) {
        return this.prisma.grade.create({ data: createGradeDto });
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
        return this.prisma.grade.update({
            where: { id },
            data: updateGradeDto,
        });
    }
    remove(id) {
        return this.prisma.grade.delete({ where: { id } });
    }
    async createOrUpdateHomeworkGrade(homeworkSubmissionId, teacherId, gradeValue, comment) {
        const submission = await this.prisma.homeworkSubmission.findUnique({
            where: { id: homeworkSubmissionId },
            include: { homework: { include: { schedule: { include: { assignment: true } } } } },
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