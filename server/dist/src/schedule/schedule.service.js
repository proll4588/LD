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
    async getMySchedule(user, startDate, endDate) {
        const now = new Date();
        const start = startDate ? new Date(startDate) : this.getWeekStart(now);
        const end = endDate ? new Date(endDate) : this.getWeekEnd(now);
        let classIds = [];
        const userId = user?.userId || user?.id;
        if (!userId || !user?.role) {
            return [];
        }
        let assignmentIds = [];
        if (user.role === client_1.Role.teacher) {
            const assignments = await this.prisma.teacherSubjectAssignment.findMany({
                where: { teacher_id: userId },
                select: { id: true, class_id: true },
            });
            assignmentIds = assignments.map((a) => a.id);
            classIds = [...new Set(assignments.map((a) => a.class_id))];
        }
        else if (user.role === client_1.Role.student) {
            const enrollments = await this.prisma.studentClassEnrollment.findMany({
                where: { student_id: userId },
                select: { class_id: true },
            });
            classIds = enrollments.map((e) => e.class_id);
        }
        if (classIds.length === 0) {
            return [];
        }
        const templatesWhere = { class_id: { in: classIds } };
        if (user.role === client_1.Role.teacher) {
            templatesWhere.assignment_id = { in: assignmentIds };
        }
        const templates = await this.prisma.scheduleTemplate.findMany({
            where: templatesWhere,
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
            },
            orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
        });
        const schedule = [];
        const currentDate = new Date(start);
        while (currentDate <= end) {
            const dayOfWeek = currentDate.getDay() === 0 ? 7 : currentDate.getDay();
            for (const template of templates) {
                if (template.day_of_week === dayOfWeek) {
                    const lessonDate = new Date(currentDate);
                    lessonDate.setHours(8, 0, 0, 0);
                    schedule.push({
                        id: `template_${template.id}_${currentDate.toISOString()}`,
                        lesson_date: lessonDate,
                        lesson_number: template.lesson_number,
                        room_number: template.room_number,
                        lesson_topic: null,
                        assignment: template.assignment,
                        assignment_id: template.assignment_id,
                        homework: [],
                    });
                }
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        const realSchedulesWhere = {
            lesson_date: { gte: start, lte: end },
        };
        if (user.role === client_1.Role.teacher) {
            realSchedulesWhere.assignment_id = { in: assignmentIds };
        }
        else {
            realSchedulesWhere.assignment = {
                class_id: { in: classIds },
            };
        }
        const realSchedules = await this.prisma.schedule.findMany({
            where: realSchedulesWhere,
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
                homework: {
                    include: {
                        next_lesson_schedule: {
                            include: {
                                assignment: {
                                    include: {
                                        teacher: true,
                                        class: true,
                                        subject: true,
                                    },
                                },
                            },
                        },
                    },
                },
                attendance: true,
            },
        });
        const toLocalDayKey = (d) => {
            const dd = new Date(d);
            const yyyy = dd.getFullYear();
            const mm = String(dd.getMonth() + 1).padStart(2, '0');
            const day = String(dd.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${day}`;
        };
        const realKeys = new Set(realSchedules.map((r) => `${toLocalDayKey(r.lesson_date)}_${r.assignment_id}_${r.lesson_number}`));
        const templatesWithoutDuplicates = schedule.filter((tpl) => {
            const key = `${toLocalDayKey(tpl.lesson_date)}_${tpl.assignment_id}_${tpl.lesson_number}`;
            return !realKeys.has(key);
        });
        return [...templatesWithoutDuplicates, ...realSchedules].sort((a, b) => {
            const dateCompare = new Date(a.lesson_date).getTime() - new Date(b.lesson_date).getTime();
            if (dateCompare !== 0)
                return dateCompare;
            return a.lesson_number - b.lesson_number;
        });
    }
    getWeekStart(date) {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - (day === 0 ? 6 : day - 1);
        return new Date(d.setDate(diff));
    }
    getWeekEnd(date) {
        const start = this.getWeekStart(date);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        return end;
    }
    async create(createScheduleDto) {
        const { lesson_date, assignment_id, lesson_number, room_number, lesson_topic } = createScheduleDto;
        const date = new Date(lesson_date);
        const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
        const dayEnd = new Date(dayStart);
        dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);
        const existing = await this.prisma.schedule.findFirst({
            where: {
                assignment_id,
                lesson_number,
                lesson_date: { gte: dayStart, lt: dayEnd },
            },
            include: {
                assignment: {
                    include: { teacher: true, class: true, subject: true },
                },
            },
        });
        if (existing) {
            if (room_number || lesson_topic) {
                return this.prisma.schedule.update({
                    where: { id: existing.id },
                    data: {
                        room_number: room_number ?? existing.room_number,
                        lesson_topic: lesson_topic ?? existing.lesson_topic,
                    },
                    include: {
                        assignment: { include: { teacher: true, class: true, subject: true } },
                    },
                });
            }
            return existing;
        }
        return this.prisma.schedule.create({
            data: {
                assignment_id,
                lesson_number,
                lesson_date: date,
                room_number,
                lesson_topic,
            },
            include: {
                assignment: { include: { teacher: true, class: true, subject: true } },
            },
        });
    }
    async ensure(createScheduleDto) {
        const { lesson_date, assignment_id, lesson_number, room_number, lesson_topic } = createScheduleDto;
        const date = new Date(lesson_date);
        const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
        const dayEnd = new Date(dayStart);
        dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);
        const existing = await this.prisma.schedule.findFirst({
            where: {
                assignment_id,
                lesson_number,
                lesson_date: { gte: dayStart, lt: dayEnd },
            },
            include: {
                assignment: {
                    include: { teacher: true, class: true, subject: true },
                },
            },
        });
        if (existing) {
            if (room_number || lesson_topic) {
                return this.prisma.schedule.update({
                    where: { id: existing.id },
                    data: {
                        room_number: room_number ?? existing.room_number,
                        lesson_topic: lesson_topic ?? existing.lesson_topic,
                    },
                    include: {
                        assignment: { include: { teacher: true, class: true, subject: true } },
                    },
                });
            }
            return existing;
        }
        return this.create(createScheduleDto);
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
    async getScheduleTemplate(classId) {
        return this.prisma.scheduleTemplate.findMany({
            where: { class_id: classId },
            include: {
                assignment: {
                    include: {
                        teacher: true,
                        class: true,
                        subject: true,
                    },
                },
            },
            orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
        });
    }
    async createScheduleTemplate(dto) {
        return this.prisma.scheduleTemplate.create({
            data: {
                class_id: dto.class_id,
                day_of_week: dto.day_of_week,
                lesson_number: dto.lesson_number,
                assignment_id: dto.assignment_id,
                room_number: dto.room_number,
            },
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
    async updateScheduleTemplate(id, dto) {
        return this.prisma.scheduleTemplate.update({
            where: { id },
            data: dto,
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
    async deleteScheduleTemplate(id) {
        return this.prisma.scheduleTemplate.delete({ where: { id } });
    }
    async deleteScheduleTemplateByPosition(classId, dayOfWeek, lessonNumber) {
        return this.prisma.scheduleTemplate.deleteMany({
            where: {
                class_id: classId,
                day_of_week: dayOfWeek,
                lesson_number: lessonNumber,
            },
        });
    }
};
exports.ScheduleService = ScheduleService;
exports.ScheduleService = ScheduleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ScheduleService);
//# sourceMappingURL=schedule.service.js.map