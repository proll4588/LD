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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParentStudentLinksController = void 0;
const common_1 = require("@nestjs/common");
const parent_student_links_service_1 = require("./parent-student-links.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let ParentStudentLinksController = class ParentStudentLinksController {
    parentStudentLinksService;
    constructor(parentStudentLinksService) {
        this.parentStudentLinksService = parentStudentLinksService;
    }
    async getParentsOfStudent(studentId) {
        return this.parentStudentLinksService.getParentsOfStudent(studentId);
    }
    async linkParentToStudent(studentId, parentId) {
        return this.parentStudentLinksService.linkParentToStudent(studentId, parentId);
    }
    async unlinkParentFromStudent(studentId, parentId) {
        return this.parentStudentLinksService.unlinkParentFromStudent(studentId, parentId);
    }
};
exports.ParentStudentLinksController = ParentStudentLinksController;
__decorate([
    (0, common_1.Get)(':studentId/parents'),
    __param(0, (0, common_1.Param)('studentId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ParentStudentLinksController.prototype, "getParentsOfStudent", null);
__decorate([
    (0, common_1.Post)(':studentId/parents'),
    __param(0, (0, common_1.Param)('studentId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('parentId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], ParentStudentLinksController.prototype, "linkParentToStudent", null);
__decorate([
    (0, common_1.Delete)(':studentId/parents/:parentId'),
    __param(0, (0, common_1.Param)('studentId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('parentId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], ParentStudentLinksController.prototype, "unlinkParentFromStudent", null);
exports.ParentStudentLinksController = ParentStudentLinksController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.admin),
    (0, common_1.Controller)('parent-student-links'),
    __metadata("design:paramtypes", [parent_student_links_service_1.ParentStudentLinksService])
], ParentStudentLinksController);
//# sourceMappingURL=parent-student-links.controller.js.map