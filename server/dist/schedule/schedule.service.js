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
exports.ScheduleService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ScheduleService = class ScheduleService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMySchedule(user) {
        const whereClause = {};
        if (user.role === client_1.Role.teacher) {
            whereClause.assignment = {
                teacher_id: user.id,
            };
        }
        if (user.role === client_1.Role.student) {
            const enrollments = await this.prisma.studentClassEnrollment.findMany({
                where: { student_id: user.id },
                select: { class_id: true },
            });
            const classIds = enrollments.map(e => e.class_id);
            whereClause.assignment = {
                class_id: { in: classIds },
            };
        }
        return this.prisma.schedule.findMany({
            where: whereClause,
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
                homework: true,
            },
            orderBy: [
                { lesson_date: 'asc' },
                { lesson_number: 'asc' },
            ],
        });
    }
    create(createScheduleDto) {
        const { lesson_date, ...rest } = createScheduleDto;
        return this.prisma.schedule.create({
            data: {
                ...rest,
                lesson_date: new Date(lesson_date),
            },
        });
    }
    findAll() {
        return this.prisma.schedule.findMany({
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
            },
        });
    }
    findOne(id) {
        return this.prisma.schedule.findUnique({
            where: { id },
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
            },
        });
    }
    update(id, updateScheduleDto) {
        const { lesson_date, ...rest } = updateScheduleDto;
        const dataToUpdate = { ...rest };
        if (lesson_date) {
            dataToUpdate.lesson_date = new Date(lesson_date);
        }
        return this.prisma.schedule.update({
            where: { id },
            data: dataToUpdate,
        });
    }
    remove(id) {
        return this.prisma.schedule.delete({ where: { id } });
    }
};
exports.ScheduleService = ScheduleService;
exports.ScheduleService = ScheduleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ScheduleService);
//# sourceMappingURL=schedule.service.js.map