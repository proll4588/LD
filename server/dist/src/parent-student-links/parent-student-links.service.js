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
exports.ParentStudentLinksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ParentStudentLinksService = class ParentStudentLinksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getParentsOfStudent(studentId) {
        const student = await this.prisma.user.findUnique({
            where: { id: studentId },
            include: { parents: true },
        });
        if (!student) {
            throw new common_1.NotFoundException(`Student with ID ${studentId} not found`);
        }
        return student.parents;
    }
    async linkParentToStudent(studentId, parentId) {
        const [student, parent] = await Promise.all([
            this.prisma.user.findUnique({ where: { id: studentId } }),
            this.prisma.user.findUnique({ where: { id: parentId } }),
        ]);
        if (!student || !parent) {
            throw new common_1.NotFoundException('Student or Parent not found');
        }
        if (student.role !== client_1.Role.student) {
            throw new common_1.BadRequestException('The specified student ID does not belong to a student.');
        }
        if (parent.role !== client_1.Role.parent) {
            throw new common_1.BadRequestException('The specified parent ID does not belong to a parent.');
        }
        return this.prisma.user.update({
            where: { id: studentId },
            data: {
                parents: {
                    connect: { id: parentId },
                },
            },
        });
    }
    async unlinkParentFromStudent(studentId, parentId) {
        const student = await this.prisma.user.findFirst({
            where: {
                id: studentId,
                parents: {
                    some: {
                        id: parentId
                    }
                }
            }
        });
        if (!student) {
            throw new common_1.NotFoundException(`Link between student ${studentId} and parent ${parentId} not found.`);
        }
        return this.prisma.user.update({
            where: { id: studentId },
            data: {
                parents: {
                    disconnect: { id: parentId },
                },
            },
        });
    }
};
exports.ParentStudentLinksService = ParentStudentLinksService;
exports.ParentStudentLinksService = ParentStudentLinksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ParentStudentLinksService);
//# sourceMappingURL=parent-student-links.service.js.map