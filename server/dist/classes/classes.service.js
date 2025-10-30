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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ClassesService = class ClassesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createClassDto) {
        return this.prisma.class.create({ data: createClassDto });
    }
    findAll() {
        return this.prisma.class.findMany({
            include: {
                main_teacher: true,
                academic_year: true,
            },
        });
    }
    findOne(id) {
        return this.prisma.class.findUnique({
            where: { id },
            include: {
                main_teacher: true,
                academic_year: true,
            },
        });
    }
    update(id, updateClassDto) {
        return this.prisma.class.update({
            where: { id },
            data: updateClassDto,
        });
    }
    remove(id) {
        return this.prisma.class.delete({ where: { id } });
    }
    enrollStudent(classId, studentId) {
        return this.prisma.studentClassEnrollment.create({
            data: {
                class_id: classId,
                student_id: studentId,
            },
        });
    }
    assignTeacher(classId, teacherId, subjectId) {
        return this.prisma.teacherSubjectAssignment.create({
            data: {
                class_id: classId,
                teacher_id: teacherId,
                subject_id: subjectId,
            },
        });
    }
    getEnrolledStudents(classId) {
        return this.prisma.studentClassEnrollment.findMany({
            where: { class_id: classId },
            include: { student: true },
        });
    }
    unenrollStudent(classId, studentId) {
        return this.prisma.studentClassEnrollment.delete({
            where: {
                student_id_class_id: {
                    student_id: studentId,
                    class_id: classId,
                },
            },
        });
    }
    getAssignedTeachers(classId) {
        return this.prisma.teacherSubjectAssignment.findMany({
            where: { class_id: classId },
            include: { teacher: true, subject: true },
        });
    }
    unassignTeacher(assignmentId) {
        return this.prisma.teacherSubjectAssignment.delete({ where: { id: assignmentId } });
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClassesService);
//# sourceMappingURL=classes.service.js.map