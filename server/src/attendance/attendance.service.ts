import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { AttendanceUpdateDto } from './dto/update-lesson-attendance.dto';
import { ClassesService } from '../classes/classes.service';

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private classesService: ClassesService,
  ) {}

  create(createAttendanceDto: CreateAttendanceDto) {
    return this.prisma.attendance.create({ data: createAttendanceDto });
  }

  findAll() {
    return this.prisma.attendance.findMany({
      include: {
        student: true,
        schedule: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.attendance.findUnique({
      where: { id },
      include: {
        student: true,
        schedule: true,
      },
    });
  }

  update(id: number, updateAttendanceDto: UpdateAttendanceDto) {
    return this.prisma.attendance.update({
      where: { id },
      data: updateAttendanceDto,
    });
  }

  remove(id: number) {
    return this.prisma.attendance.delete({ where: { id } });
  }

  async getAttendanceForLesson(scheduleId: number) {
    return this.prisma.attendance.findMany({
      where: { schedule_id: scheduleId },
      include: {
        student: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            middle_name: true,
          },
        },
      },
    });
  }

  async updateLessonAttendance(
    scheduleId: number,
    updates: AttendanceUpdateDto[],
  ) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id: scheduleId },
      include: { assignment: { include: { class: true } } },
    });

    if (!schedule) {
      throw new NotFoundException(`Schedule with ID ${scheduleId} not found.`);
    }

    const classId = schedule.assignment.class.id;

    // Fetch all students enrolled in this class
    const enrolledStudents =
      await this.classesService.getEnrolledStudents(classId);
    const enrolledStudentIds = new Set(
      enrolledStudents.map((s) => s.student.id),
    );

    const transaction = updates
      .map((update) => {
        if (!enrolledStudentIds.has(update.studentId)) {
          // Optionally throw an error or skip if student is not in the class
          // For now, let's assume updates only come for enrolled students
          // or handle this more gracefully if needed.
          console.warn(
            `Student ${update.studentId} not enrolled in class for schedule ${scheduleId}. Skipping.`,
          );
          return; // Skip this update
        }

        return this.prisma.attendance.upsert({
          where: {
            student_id_schedule_id: {
              student_id: update.studentId,
              schedule_id: scheduleId,
            },
          },
          update: { status: update.status, reason: update.reason },
          create: {
            student_id: update.studentId,
            schedule_id: scheduleId,
            status: update.status,
            reason: update.reason,
          },
        });
      })
      .filter((item) => item !== null); // Filter out any skipped updates

    return this.prisma.$transaction(transaction as any[]);
  }
}
