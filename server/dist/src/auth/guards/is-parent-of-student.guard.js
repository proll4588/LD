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
exports.IsParentOfStudentGuard = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let IsParentOfStudentGuard = class IsParentOfStudentGuard {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const studentId = parseInt(request.params.id, 10);
        if (user.role === client_1.Role.admin) {
            return true;
        }
        if (user.role === client_1.Role.student) {
            return true;
        }
        if (user.role !== client_1.Role.parent) {
            return false;
        }
        if (isNaN(studentId)) {
            throw new common_1.ForbiddenException('Invalid student ID provided.');
        }
        const parent = await this.prisma.user.findUnique({
            where: { id: user.userId, role: client_1.Role.parent },
            include: {
                children: {
                    where: { id: studentId },
                },
            },
        });
        if (!parent || parent.children.length === 0) {
            throw new common_1.ForbiddenException('You are not authorized to view this student\'s data.');
        }
        return true;
    }
};
exports.IsParentOfStudentGuard = IsParentOfStudentGuard;
exports.IsParentOfStudentGuard = IsParentOfStudentGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], IsParentOfStudentGuard);
//# sourceMappingURL=is-parent-of-student.guard.js.map