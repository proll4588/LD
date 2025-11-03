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
        const { schedule_id, next_lesson_schedule_id, ...rest } = createHomeworkDto;
        const schedule = await this.prisma.schedule.findUnique({
            where: { id: schedule_id },
            include: { assignment: true },
        });
        if (!schedule || schedule.assignment.teacher_id !== userId) {
            throw new common_1.ForbiddenException('You are not allowed to create homework for this lesson.');
        }
        if (next_lesson_schedule_id) {
            const nextLesson = await this.prisma.schedule.findUnique({
                where: { id: next_lesson_schedule_id },
                include: { assignment: true },
            });
            if (!nextLesson || nextLesson.assignment.teacher_id !== userId) {
                throw new common_1.ForbiddenException('You are not allowed to set next lesson for this homework.');
            }
            if (nextLesson.assignment.subject_id !== schedule.assignment.subject_id ||
                nextLesson.assignment.class_id !== schedule.assignment.class_id) {
                throw new common_1.ForbiddenException('Next lesson must be for the same subject and class.');
            }
        }
        return this.prisma.homework.create({
            data: {
                ...rest,
                schedule_id,
                next_lesson_schedule_id: next_lesson_schedule_id || null,
            },
            include: {
                schedule: {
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
        });
    }
    findAll() {
        return this.prisma.homework.findMany({
            include: {
                schedule: {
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
        });
    }
    findOne(id) {
        return this.prisma.homework.findUnique({
            where: { id },
            include: {
                schedule: {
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
        const { next_lesson_schedule_id, ...rest } = updateHomeworkDto;
        const dataToUpdate = { ...rest };
        if (next_lesson_schedule_id !== undefined) {
            if (next_lesson_schedule_id) {
                const nextLesson = await this.prisma.schedule.findUnique({
                    where: { id: next_lesson_schedule_id },
                    include: { assignment: true },
                });
                if (!nextLesson || nextLesson.assignment.teacher_id !== userId) {
                    throw new common_1.ForbiddenException('You are not allowed to set next lesson for this homework.');
                }
                if (nextLesson.assignment.subject_id !==
                    homework.schedule.assignment.subject_id ||
                    nextLesson.assignment.class_id !==
                        homework.schedule.assignment.class_id) {
                    throw new common_1.ForbiddenException('Next lesson must be for the same subject and class.');
                }
            }
            dataToUpdate.next_lesson_schedule_id = next_lesson_schedule_id || null;
        }
        return this.prisma.homework.update({
            where: { id },
            data: dataToUpdate,
            include: {
                schedule: {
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
            include: {
                schedule: {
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
        });
    }
};
exports.HomeworkService = HomeworkService;
exports.HomeworkService = HomeworkService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HomeworkService);
//# sourceMappingURL=homework.service.js.map