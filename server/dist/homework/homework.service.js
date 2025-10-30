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
exports.HomeworkService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let HomeworkService = class HomeworkService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createHomeworkDto, userId) {
        const { schedule_id, due_date, ...rest } = createHomeworkDto;
        const schedule = await this.prisma.schedule.findUnique({
            where: { id: schedule_id },
            include: { assignment: true },
        });
        if (!schedule || schedule.assignment.teacher_id !== userId) {
            throw new common_1.ForbiddenException('You are not allowed to create homework for this lesson.');
        }
        return this.prisma.homework.create({
            data: {
                ...rest,
                schedule_id,
                due_date: new Date(due_date),
            },
        });
    }
    findAll() {
        return this.prisma.homework.findMany({
            include: {
                schedule: true,
            },
        });
    }
    findOne(id) {
        return this.prisma.homework.findUnique({
            where: { id },
            include: {
                schedule: true,
            },
        });
    }
    async update(id, updateHomeworkDto, userId) {
        const homework = await this.prisma.homework.findUnique({
            where: { id },
            include: { schedule: { include: { assignment: true } } },
        });
        if (!homework || homework.schedule.assignment.teacher_id !== userId) {
            throw new common_1.ForbiddenException('You are not allowed to update this homework.');
        }
        const { due_date, ...rest } = updateHomeworkDto;
        const dataToUpdate = { ...rest };
        if (due_date) {
            dataToUpdate.due_date = new Date(due_date);
        }
        return this.prisma.homework.update({
            where: { id },
            data: dataToUpdate,
        });
    }
    async remove(id, userId) {
        const homework = await this.prisma.homework.findUnique({
            where: { id },
            include: { schedule: { include: { assignment: true } } },
        });
        if (!homework || homework.schedule.assignment.teacher_id !== userId) {
            throw new common_1.ForbiddenException('You are not allowed to delete this homework.');
        }
        return this.prisma.homework.delete({ where: { id } });
    }
    findAllForSchedule(scheduleId) {
        return this.prisma.homework.findMany({
            where: { schedule_id: scheduleId },
        });
    }
};
exports.HomeworkService = HomeworkService;
exports.HomeworkService = HomeworkService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HomeworkService);
//# sourceMappingURL=homework.service.js.map