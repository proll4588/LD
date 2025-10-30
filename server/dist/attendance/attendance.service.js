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
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const classes_service_1 = require("../classes/classes.service");
let AttendanceService = class AttendanceService {
    prisma;
    classesService;
    constructor(prisma, classesService) {
        this.prisma = prisma;
        this.classesService = classesService;
    }
    create(createAttendanceDto) {
        return this.prisma.attendance.create({ data: createAttendanceDto });
    }
    findAll() {
        return this.prisma.attendance.findMany({
            include: {
                student: true,
                schedule: true,
            },
        });
    }
    findOne(id) {
        return this.prisma.attendance.findUnique({
            where: { id },
            include: {
                student: true,
                schedule: true,
            },
        });
    }
    update(id, updateAttendanceDto) {
        return this.prisma.attendance.update({
            where: { id },
            data: updateAttendanceDto,
        });
    }
    remove(id) {
        return this.prisma.attendance.delete({ where: { id } });
    }
    async getAttendanceForLesson(scheduleId) {
        return this.prisma.attendance.findMany({
            where: { schedule_id: scheduleId },
            include: {
                student: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        middle_name: true,
                    },
                },
            },
        });
    }
    async updateLessonAttendance(scheduleId, updates) {
        const schedule = await this.prisma.schedule.findUnique({
            where: { id: scheduleId },
            include: { assignment: { include: { class: true } } },
        });
        if (!schedule) {
            throw new common_1.NotFoundException(`Schedule with ID ${scheduleId} not found.`);
        }
        const classId = schedule.assignment.class.id;
        const enrolledStudents = await this.classesService.getEnrolledStudents(classId);
        const enrolledStudentIds = new Set(enrolledStudents.map((s) => s.student.id));
        const transaction = updates
            .map((update) => {
            if (!enrolledStudentIds.has(update.studentId)) {
                console.warn(`Student ${update.studentId} not enrolled in class for schedule ${scheduleId}. Skipping.`);
                return;
            }
            return this.prisma.attendance.upsert({
                where: {
                    student_id_schedule_id: {
                        student_id: update.studentId,
                        schedule_id: scheduleId,
                    },
                },
                update: { status: update.status, reason: update.reason },
                create: {
                    student_id: update.studentId,
                    schedule_id: scheduleId,
                    status: update.status,
                    reason: update.reason,
                },
            });
        })
            .filter((item) => item !== null);
        return this.prisma.$transaction(transaction);
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        classes_service_1.ClassesService])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map