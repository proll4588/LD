"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./prisma/prisma.module");
const users_module_1 = require("./users/users.module");
const subjects_module_1 = require("./subjects/subjects.module");
const classes_module_1 = require("./classes/classes.module");
const academic_years_module_1 = require("./academic-years/academic-years.module");
const schedule_module_1 = require("./schedule/schedule.module");
const homework_module_1 = require("./homework/homework.module");
const grades_module_1 = require("./grades/grades.module");
const attendance_module_1 = require("./attendance/attendance.module");
const announcements_module_1 = require("./announcements/announcements.module");
const auth_module_1 = require("./auth/auth.module");
const parent_student_links_module_1 = require("./parent-student-links/parent-student-links.module");
const reports_module_1 = require("./reports/reports.module");
const homework_submissions_module_1 = require("./homework-submissions/homework-submissions.module");
const config_1 = require("@nestjs/config");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule, users_module_1.UsersModule, subjects_module_1.SubjectsModule, classes_module_1.ClassesModule, academic_years_module_1.AcademicYearsModule, schedule_module_1.ScheduleModule, homework_module_1.HomeworkModule, grades_module_1.GradesModule, attendance_module_1.AttendanceModule, announcements_module_1.AnnouncementsModule, auth_module_1.AuthModule, parent_student_links_module_1.ParentStudentLinksModule, reports_module_1.ReportsModule, homework_submissions_module_1.HomeworkSubmissionsModule
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map