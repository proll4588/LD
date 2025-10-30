import { Injectable } from '@nestjs/common';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

  create(createClassDto: CreateClassDto) {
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

  findOne(id: number) {
    return this.prisma.class.findUnique({
      where: { id },
      include: {
        main_teacher: true,
        academic_year: true,
      },
    });
  }

  update(id: number, updateClassDto: UpdateClassDto) {
    return this.prisma.class.update({
      where: { id },
      data: updateClassDto,
    });
  }

  remove(id: number) {
    return this.prisma.class.delete({ where: { id } });
  }

  enrollStudent(classId: number, studentId: number) {
    return this.prisma.studentClassEnrollment.create({
      data: {
        class_id: classId,
        student_id: studentId,
      },
    });
  }

  assignTeacher(classId: number, teacherId: number, subjectId: number) {
    return this.prisma.teacherSubjectAssignment.create({
      data: {
        class_id: classId,
        teacher_id: teacherId,
        subject_id: subjectId,
      },
    });
  }

  getEnrolledStudents(classId: number) {
    return this.prisma.studentClassEnrollment.findMany({
      where: { class_id: classId },
      include: { student: true },
    });
  }

  unenrollStudent(classId: number, studentId: number) {
    return this.prisma.studentClassEnrollment.delete({
      where: {
        student_id_class_id: {
          student_id: studentId,
          class_id: classId,
        },
      },
    });
  }

  getAssignedTeachers(classId: number) {
    return this.prisma.teacherSubjectAssignment.findMany({
      where: { class_id: classId },
      include: { teacher: true, subject: true },
    });
  }

  unassignTeacher(assignmentId: number) {
    return this.prisma.teacherSubjectAssignment.delete({ where: { id: assignmentId } });
  }
}