import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

  async create(createClassDto: CreateClassDto) {
    const { periods, grading_mode, ...rest } = createClassDto as any;
    return this.prisma.$transaction(async (tx) => {
      const cls = await tx.class.create({ data: { ...rest, grading_mode } });
      if (Array.isArray(periods) && periods.length > 0) {
        // compute end_date: for each period use next start - 1 day; last till academic_year end
        const ay = await tx.academicYear.findUnique({
          where: { id: cls.academic_year_id },
        });
        const sorted = [...periods].sort((a, b) => a.index - b.index);
        for (let i = 0; i < sorted.length; i++) {
          const p = sorted[i];
          const startDate = new Date(p.start_date);
          let endDate: Date;
          if (i < sorted.length - 1) {
            const nextStart = new Date(sorted[i + 1].start_date);
            endDate = new Date(nextStart);
            endDate.setDate(endDate.getDate() - 1);
          } else {
            endDate = ay
              ? new Date(ay.end_date as unknown as string)
              : new Date(startDate);
          }
          await tx.classPeriod.create({
            data: {
              class_id: cls.id,
              period_type: p.period_type,
              index: p.index,
              start_date: startDate,
              end_date: endDate,
            },
          });
        }
      }
      return cls;
    });
  }

  findAll() {
    return this.prisma.class.findMany({
      include: {
        main_teacher: true,
        academic_year: true,
        periods: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.class.findUnique({
      where: { id },
      include: {
        main_teacher: true,
        academic_year: true,
        periods: true,
      },
    });
  }

  async update(id: number, updateClassDto: UpdateClassDto) {
    const { periods, grading_mode, ...rest } = updateClassDto as any;
    return this.prisma.$transaction(async (tx) => {
      const cls = await tx.class.update({
        where: { id },
        data: { ...rest, grading_mode },
      });
      if (Array.isArray(periods)) {
        await tx.classPeriod.deleteMany({ where: { class_id: id } });
        const ay = await tx.academicYear.findUnique({
          where: { id: cls.academic_year_id },
        });
        const sorted = [...periods].sort((a, b) => a.index - b.index);
        for (let i = 0; i < sorted.length; i++) {
          const p = sorted[i];
          const startDate = new Date(p.start_date);
          let endDate: Date;
          if (i < sorted.length - 1) {
            const nextStart = new Date(sorted[i + 1].start_date);
            endDate = new Date(nextStart);
            endDate.setDate(endDate.getDate() - 1);
          } else {
            endDate = ay
              ? new Date(ay.end_date as unknown as string)
              : new Date(startDate);
          }
          await tx.classPeriod.create({
            data: {
              class_id: id,
              period_type: p.period_type,
              index: p.index,
              start_date: startDate,
              end_date: endDate,
            },
          });
        }
      }
      return cls;
    });
  }

  remove(id: number) {
    return this.prisma.class.delete({ where: { id } });
  }

  async enrollStudent(classId: number, studentId: number) {
    // Verify that class and student exist
    const [classExists, student] = await Promise.all([
      this.prisma.class.findUnique({ where: { id: classId } }),
      this.prisma.user.findUnique({ where: { id: studentId } }),
    ]);

    if (!classExists) {
      throw new NotFoundException('Class not found');
    }

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (student.role !== Role.student) {
      throw new ConflictException('User is not a student');
    }

    try {
      return await this.prisma.studentClassEnrollment.create({
        data: {
          class_id: classId,
          student_id: studentId,
        },
      });
    } catch (error: any) {
      // Handle Prisma unique constraint violation (duplicate enrollment)
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Student is already enrolled in this class',
        );
      }
      // Handle foreign key constraint violations
      if (error.code === 'P2003') {
        throw new ConflictException('Invalid class or student reference');
      }
      // Re-throw other errors
      throw error;
    }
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

  async getEnrolledStudents(classId: number) {
    const enrollments = await this.prisma.studentClassEnrollment.findMany({
      where: { class_id: classId },
      include: { student: true },
    });
    // Return only the student objects, filtering out any null/undefined students
    return enrollments
      .map((enrollment) => enrollment.student)
      .filter((student) => student !== null && student !== undefined);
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
    return this.prisma.teacherSubjectAssignment.delete({
      where: { id: assignmentId },
    });
  }
}
