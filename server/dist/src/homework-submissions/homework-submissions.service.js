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
exports.HomeworkSubmissionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let HomeworkSubmissionsService = class HomeworkSubmissionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createOrUpdate(dto, studentId) {
        const { homework_id, content, attachment_url } = dto;
        const homework = await this.prisma.homework.findUnique({
            where: { id: homework_id },
            include: { schedule: { include: { assignment: true } } },
        });
        if (!homework) {
            throw new common_1.NotFoundException('Homework not found.');
        }
        const classId = homework.schedule.assignment.class_id;
        const enrollment = await this.prisma.studentClassEnrollment.findUnique({
            where: {
                student_id_class_id: {
                    student_id: studentId,
                    class_id: classId,
                },
            },
        });
        if (!enrollment) {
            throw new common_1.ForbiddenException('You are not enrolled in the class for this homework.');
        }
        const existingSubmission = await this.prisma.homeworkSubmission.findFirst({
            where: { homework_id, student_id: studentId }
        });
        if (existingSubmission) {
            return this.prisma.homeworkSubmission.update({
                where: { id: existingSubmission.id },
                data: { content, attachment_url, submission_date: new Date() }
            });
        }
        else {
            return this.prisma.homeworkSubmission.create({
                data: {
                    homework_id,
                    student_id: studentId,
                    content,
                    attachment_url,
                }
            });
        }
    }
    async getSubmissionsForHomework(homeworkId) {
        const homework = await this.prisma.homework.findUnique({
            where: { id: homeworkId },
        });
        if (!homework) {
            throw new common_1.NotFoundException(`Homework with ID ${homeworkId} not found.`);
        }
        return this.prisma.homeworkSubmission.findMany({
            where: { homework_id: homeworkId },
            include: {
                student: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        middle_name: true,
                        login: true,
                    },
                },
            },
            orderBy: { submission_date: 'asc' },
        });
    }
};
exports.HomeworkSubmissionsService = HomeworkSubmissionsService;
exports.HomeworkSubmissionsService = HomeworkSubmissionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HomeworkSubmissionsService);
//# sourceMappingURL=homework-submissions.service.js.map