import { Injectable } from '@nestjs/common';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  async getMySchedule(user: any) {
    const whereClause: any = {};

    if (user.role === Role.teacher) {
      whereClause.assignment = {
        teacher_id: user.id,
      };
    }

    if (user.role === Role.student) {
      const enrollments = await this.prisma.studentClassEnrollment.findMany({
        where: { student_id: user.id },
        select: { class_id: true },
      });
      const classIds = enrollments.map(e => e.class_id);

      whereClause.assignment = {
        class_id: { in: classIds },
      };
    }

    return this.prisma.schedule.findMany({
      where: whereClause,
      include: {
        assignment: {
          include: {
            teacher: true,
            class: true,
            subject: true,
          },
        },
        homework: true,
      },
      orderBy: [
        { lesson_date: 'asc' },
        { lesson_number: 'asc' },
      ],
    });
  }

  create(createScheduleDto: CreateScheduleDto) {
    const { lesson_date, ...rest } = createScheduleDto;
    return this.prisma.schedule.create({
      data: {
        ...rest,
        lesson_date: new Date(lesson_date),
      },
    });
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

  findOne(id: number) {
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

  update(id: number, updateScheduleDto: UpdateScheduleDto) {
    const { lesson_date, ...rest } = updateScheduleDto;
    const dataToUpdate: any = { ...rest };

    if (lesson_date) {
      dataToUpdate.lesson_date = new Date(lesson_date);
    }

    return this.prisma.schedule.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  remove(id: number) {
    return this.prisma.schedule.delete({ where: { id } });
  }
}