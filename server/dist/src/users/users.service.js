"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
const activation_code_utils_1 = require("../utils/activation-code.utils");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createUserDto) {
        const { password, ...userData } = createUserDto;
        if (password) {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            return this.prisma.user.create({
                data: {
                    ...userData,
                    password_hash: hashedPassword,
                    is_activated: true,
                },
            });
        }
        else {
            let activationToken = '';
            let isUnique = false;
            for (let i = 0; i < 10; i++) {
                activationToken = (0, activation_code_utils_1.generateActivationCode)();
                const existing = await this.prisma.user.findUnique({
                    where: { activation_token: activationToken },
                });
                if (!existing) {
                    isUnique = true;
                    break;
                }
            }
            if (!isUnique) {
                throw new common_1.ConflictException('Не удалось сгенерировать уникальный код активации');
            }
            return this.prisma.user.create({
                data: {
                    ...userData,
                    activation_token: activationToken,
                    activation_token_expires_at: (0, activation_code_utils_1.getActivationTokenExpiryDate)(30),
                    is_activated: false,
                },
            });
        }
    }
    findAll(role, search) {
        const where = {};
        if (role) {
            where.role = role;
        }
        if (search && search.trim()) {
            const searchTerm = search.trim();
            where.OR = [
                { login: { contains: searchTerm, mode: 'insensitive' } },
                { first_name: { contains: searchTerm, mode: 'insensitive' } },
                { last_name: { contains: searchTerm, mode: 'insensitive' } },
                { email: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        return this.prisma.user.findMany({
            where,
            orderBy: [
                { last_name: 'asc' },
                { first_name: 'asc' },
            ],
        });
    }
    findOne(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                student_enrollments: {
                    include: {
                        class: true,
                    },
                },
            },
        });
    }
    findOneByLogin(login) {
        return this.prisma.user.findUnique({ where: { login } });
    }
    async update(id, updateUserDto) {
        const { password, ...userData } = updateUserDto;
        if (password) {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            return this.prisma.user.update({
                where: { id },
                data: {
                    ...userData,
                    password_hash: hashedPassword,
                },
            });
        }
        return this.prisma.user.update({
            where: { id },
            data: userData,
        });
    }
    remove(id) {
        return this.prisma.user.delete({ where: { id } });
    }
    getHomeworkForStudent(studentId, startDate, endDate) {
        const dateFilter = {};
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setDate(end.getDate() + 1);
            dateFilter.OR = [
                {
                    next_lesson_schedule: {
                        lesson_date: {
                            gte: start,
                            lt: end,
                        },
                    },
                },
                {
                    next_lesson_schedule_id: null,
                    schedule: {
                        lesson_date: {
                            gte: new Date(start.getTime() - 24 * 60 * 60 * 1000),
                            lt: new Date(end.getTime() - 24 * 60 * 60 * 1000),
                        },
                    },
                },
            ];
        }
        return this.prisma.homework.findMany({
            where: {
                ...dateFilter,
                schedule: {
                    assignment: {
                        class: {
                            student_enrollments: {
                                some: {
                                    student_id: studentId,
                                },
                            },
                        },
                    },
                },
            },
            include: {
                schedule: {
                    include: {
                        assignment: {
                            include: {
                                subject: true,
                            },
                        },
                    },
                },
                next_lesson_schedule: {
                    include: {
                        assignment: {
                            include: {
                                subject: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    getGradesForStudent(studentId) {
        return this.prisma.grade.findMany({
            where: {
                student_id: studentId,
            },
            include: {
                subject: true,
                teacher: true,
            },
            orderBy: {
                date: 'desc',
            },
        });
    }
    getScheduleForStudent(studentId) {
        return this.prisma.schedule.findMany({
            where: {
                assignment: {
                    class: {
                        student_enrollments: {
                            some: {
                                student_id: studentId,
                            },
                        },
                    },
                },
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
            orderBy: {
                lesson_date: 'asc',
            },
        });
    }
    getAttendanceForStudent(studentId) {
        return this.prisma.attendance.findMany({
            where: {
                student_id: studentId,
            },
            include: {
                schedule: {
                    include: {
                        assignment: {
                            include: {
                                subject: true,
                                class: true,
                                teacher: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                schedule: { lesson_date: 'desc' },
            },
        });
    }
    async getChildrenForParent(parentId) {
        const parent = await this.prisma.user.findUnique({
            where: { id: parentId, role: 'parent' },
            include: {
                children: {
                    include: {
                        student_enrollments: {
                            include: {
                                class: true,
                            },
                        },
                    },
                },
            },
        });
        if (!parent) {
            throw new common_1.NotFoundException(`Parent with ID ${parentId} not found.`);
        }
        return parent.children;
    }
    async validateActivationToken(activationToken) {
        const user = await this.prisma.user.findUnique({
            where: { activation_token: activationToken },
        });
        if (!user) {
            throw new common_1.NotFoundException('Неверный код активации');
        }
        if (user.is_activated) {
            throw new common_1.BadRequestException('Аккаунт уже активирован');
        }
        if (user.activation_token_expires_at &&
            (0, activation_code_utils_1.isActivationTokenExpired)(user.activation_token_expires_at)) {
            throw new common_1.BadRequestException('Срок действия кода активации истек');
        }
        return user;
    }
    async activateUser(activationToken, login, password) {
        const user = await this.validateActivationToken(activationToken);
        const existingUser = await this.prisma.user.findUnique({
            where: { login },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Логин уже занят');
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        return this.prisma.user.update({
            where: { id: user.id },
            data: {
                login,
                password_hash: hashedPassword,
                is_activated: true,
                activation_token: null,
                activation_token_expires_at: null,
            },
        });
    }
    async regenerateActivationToken(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('Пользователь не найден');
        }
        if (user.is_activated) {
            throw new common_1.BadRequestException('Аккаунт уже активирован');
        }
        let activationToken = '';
        let isUnique = false;
        for (let i = 0; i < 10; i++) {
            activationToken = (0, activation_code_utils_1.generateActivationCode)();
            const existing = await this.prisma.user.findUnique({
                where: { activation_token: activationToken },
            });
            if (!existing) {
                isUnique = true;
                break;
            }
        }
        if (!isUnique) {
            throw new common_1.ConflictException('Не удалось сгенерировать уникальный код активации');
        }
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                activation_token: activationToken,
                activation_token_expires_at: (0, activation_code_utils_1.getActivationTokenExpiryDate)(30),
            },
        });
    }
    async resetPassword(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('Пользователь не найден');
        }
        let activationToken = '';
        let isUnique = false;
        for (let i = 0; i < 10; i++) {
            activationToken = (0, activation_code_utils_1.generateActivationCode)();
            const existing = await this.prisma.user.findUnique({
                where: { activation_token: activationToken },
            });
            if (!existing) {
                isUnique = true;
                break;
            }
        }
        if (!isUnique) {
            throw new common_1.ConflictException('Не удалось сгенерировать уникальный код активации');
        }
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                is_activated: false,
                login: null,
                password_hash: null,
                activation_token: activationToken,
                activation_token_expires_at: (0, activation_code_utils_1.getActivationTokenExpiryDate)(30),
            },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map