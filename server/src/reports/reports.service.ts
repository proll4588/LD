
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getStudentGradesReport(studentId: number, subjectId?: number, academicYearId?: number) {
    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, first_name: true, last_name: true, middle_name: true, role: true },
    });

    if (!student || student.role !== Role.student) {
      throw new NotFoundException(`Student with ID ${studentId} not found or is not a student.`);
    }

    const whereClause: any = { student_id: studentId };
    if (subjectId) {
      whereClause.subject_id = subjectId;
    }

    // To filter by academic year, we need to join through the class and academic_year tables.
    // Prisma doesn't directly support joins on related models in a simple where clause for a deeply nested relation.
    // We'll fetch grades and then filter them in memory or adjust the query if performance is an issue with large datasets.
    // For now, let's fetch all grades and filter by academic year if provided.

    const grades = await this.prisma.grade.findMany({
      where: whereClause,
      include: {
        subject: { select: { name: true } },
        teacher: { select: { first_name: true, last_name: true, middle_name: true } },
      },
      orderBy: { date: 'asc' },
    });

    let filteredGrades = grades;

    if (academicYearId) {
      // Get classes for the academic year
      const classesInYear = await this.prisma.class.findMany({
        where: { academic_year_id: academicYearId },
        select: { id: true },
      });
      const classIdsInYear = classesInYear.map(c => c.id);

      // Get student enrollments in those classes
      const studentEnrollmentsInYear = await this.prisma.studentClassEnrollment.findMany({
        where: { student_id: studentId, class_id: { in: classIdsInYear } },
        select: { class_id: true },
      });
      const studentClassIds = studentEnrollmentsInYear.map(e => e.class_id);

      // Filter grades based on the subjects taught in those classes during that academic year
      // This is getting complex. A simpler approach for now: assume grades are always tied to a subject.
      // If a grade is given, it implies the student was in a class where that subject was taught.
      // For a robust solution, we'd need to ensure the grade's date falls within the academic year
      // and the student was enrolled in a class for that subject during that period.
      // For simplicity, let's just filter by academic year based on the grade date falling within the academic year's range.

      const academicYear = await this.prisma.academicYear.findUnique({
        where: { id: academicYearId },
      });

      if (!academicYear) {
        throw new BadRequestException(`Academic year with ID ${academicYearId} not found.`);
      }

      filteredGrades = grades.filter(grade => {
        const gradeDate = new Date(grade.date);
        return gradeDate >= academicYear.start_date && gradeDate <= academicYear.end_date;
      });
    }

    return {
      student: { ...student, role: undefined }, // Remove role from student object for report
      grades: filteredGrades.map(grade => ({
        id: grade.id,
        date: grade.date.toISOString().split('T')[0],
        subject: grade.subject.name,
        grade: grade.grade,
        grade_type: grade.grade_type,
        teacher: `${grade.teacher.last_name} ${grade.teacher.first_name}`,
        comment: grade.comment,
      })),
    };
  }

  async getStudentAttendanceReport(studentId: number, startDate?: Date, endDate?: Date) {
    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, first_name: true, last_name: true, middle_name: true, role: true },
    });

    if (!student || student.role !== Role.student) {
      throw new NotFoundException(`Student with ID ${studentId} not found or is not a student.`);
    }

    const whereClause: any = { student_id: studentId };
    if (startDate && endDate) {
      whereClause.schedule = {
        lesson_date: {
          gte: startDate,
          lte: endDate,
        },
      };
    } else if (startDate) {
      whereClause.schedule = {
        lesson_date: {
          gte: startDate,
        },
      };
    } else if (endDate) {
      whereClause.schedule = {
        lesson_date: {
          lte: endDate,
        },
      };
    }

    const attendanceRecords = await this.prisma.attendance.findMany({
      where: whereClause,
      include: {
        schedule: {
          include: {
            assignment: {
              include: {
                subject: { select: { name: true } },
                class: { select: { name: true } },
                teacher: { select: { first_name: true, last_name: true } },
              },
            },
          },
        },
      },
      orderBy: { schedule: { lesson_date: 'asc' } },
    });

    return {
      student: { ...student, role: undefined },
      attendance: attendanceRecords.map(record => ({
        id: record.id,
        date: record.schedule.lesson_date.toISOString().split('T')[0],
        lesson_number: record.schedule.lesson_number,
        class: record.schedule.assignment.class.name,
        subject: record.schedule.assignment.subject.name,
        teacher: `${record.schedule.assignment.teacher.last_name} ${record.schedule.assignment.teacher.first_name}`,
        status: record.status,
        reason: record.reason,
      })),
    };
  }
}
