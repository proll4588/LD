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
exports.HomeworkSubmissionsController = void 0;
const common_1 = require("@nestjs/common");
const homework_submissions_service_1 = require("./homework-submissions.service");
const create_submission_dto_1 = require("./dto/create-submission.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const get_user_decorator_1 = require("../auth/decorators/get-user.decorator");
let HomeworkSubmissionsController = class HomeworkSubmissionsController {
    submissionsService;
    constructor(submissionsService) {
        this.submissionsService = submissionsService;
    }
    createOrUpdate(createSubmissionDto, user) {
        return this.submissionsService.createOrUpdate(createSubmissionDto, user.id);
    }
    getSubmissionsForHomework(homeworkId) {
        return this.submissionsService.getSubmissionsForHomework(homeworkId);
    }
};
exports.HomeworkSubmissionsController = HomeworkSubmissionsController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('student'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_submission_dto_1.CreateSubmissionDto, Object]),
    __metadata("design:returntype", void 0)
], HomeworkSubmissionsController.prototype, "createOrUpdate", null);
__decorate([
    (0, common_1.Get)('homework/:homeworkId'),
    (0, roles_decorator_1.Roles)('teacher'),
    __param(0, (0, common_1.Param)('homeworkId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], HomeworkSubmissionsController.prototype, "getSubmissionsForHomework", null);
exports.HomeworkSubmissionsController = HomeworkSubmissionsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('homework-submissions'),
    __metadata("design:paramtypes", [homework_submissions_service_1.HomeworkSubmissionsService])
], HomeworkSubmissionsController);
//# sourceMappingURL=homework-submissions.controller.js.map