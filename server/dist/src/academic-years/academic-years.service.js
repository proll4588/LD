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
exports.AcademicYearsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AcademicYearsService = class AcademicYearsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createAcademicYearDto) {
        const { start_date, end_date, ...rest } = createAcademicYearDto;
        return this.prisma.academicYear.create({
            data: {
                ...rest,
                start_date: new Date(start_date),
                end_date: new Date(end_date),
            },
        });
    }
    findAll() {
        return this.prisma.academicYear.findMany();
    }
    findOne(id) {
        return this.prisma.academicYear.findUnique({ where: { id } });
    }
    update(id, updateAcademicYearDto) {
        const { start_date, end_date, ...rest } = updateAcademicYearDto;
        const dataToUpdate = { ...rest };
        if (start_date) {
            dataToUpdate.start_date = new Date(start_date);
        }
        if (end_date) {
            dataToUpdate.end_date = new Date(end_date);
        }
        return this.prisma.academicYear.update({
            where: { id },
            data: dataToUpdate,
        });
    }
    remove(id) {
        return this.prisma.academicYear.delete({ where: { id } });
    }
};
exports.AcademicYearsService = AcademicYearsService;
exports.AcademicYearsService = AcademicYearsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AcademicYearsService);
//# sourceMappingURL=academic-years.service.js.map