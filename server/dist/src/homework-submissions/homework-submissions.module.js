"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomeworkSubmissionsModule = void 0;
const common_1 = require("@nestjs/common");
const homework_submissions_service_1 = require("./homework-submissions.service");
const homework_submissions_controller_1 = require("./homework-submissions.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const homework_module_1 = require("../homework/homework.module");
let HomeworkSubmissionsModule = class HomeworkSubmissionsModule {
};
exports.HomeworkSubmissionsModule = HomeworkSubmissionsModule;
exports.HomeworkSubmissionsModule = HomeworkSubmissionsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, homework_module_1.HomeworkModule],
        controllers: [homework_submissions_controller_1.HomeworkSubmissionsController],
        providers: [homework_submissions_service_1.HomeworkSubmissionsService],
        exports: [homework_submissions_service_1.HomeworkSubmissionsService],
    })
], HomeworkSubmissionsModule);
//# sourceMappingURL=homework-submissions.module.js.map