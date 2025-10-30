import { Injectable, ForbiddenException } from '@nestjs/common';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HomeworkService {
  constructor(private prisma: PrismaService) {}

  async create(createHomeworkDto: CreateHomeworkDto, userId: number) {
    const { schedule_id, due_date, ...rest } = createHomeworkDto;

    const schedule = await this.prisma.schedule.findUnique({
      where: { id: schedule_id },
      include: { assignment: true },
    });

    if (!schedule || schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException('You are not allowed to create homework for this lesson.');
    }

    return this.prisma.homework.create({
      data: {
        ...rest,
        schedule_id,
        due_date: new Date(due_date),
      },
    });
  }

  findAll() {
    return this.prisma.homework.findMany({
      include: {
        schedule: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.homework.findUnique({
      where: { id },
      include: {
        schedule: true,
      },
    });
  }

  async update(id: number, updateHomeworkDto: UpdateHomeworkDto, userId: number) {
    const homework = await this.prisma.homework.findUnique({
      where: { id },
      include: { schedule: { include: { assignment: true } } },
    });

    if (!homework || homework.schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException('You are not allowed to update this homework.');
    }

    const { due_date, ...rest } = updateHomeworkDto;
    const dataToUpdate: any = { ...rest };
    if (due_date) {
      dataToUpdate.due_date = new Date(due_date);
    }

    return this.prisma.homework.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  async remove(id: number, userId: number) {
    const homework = await this.prisma.homework.findUnique({
      where: { id },
      include: { schedule: { include: { assignment: true } } },
    });

    if (!homework || homework.schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException('You are not allowed to delete this homework.');
    }

    return this.prisma.homework.delete({ where: { id } });
  }

  findAllForSchedule(scheduleId: number) {
    return this.prisma.homework.findMany({
      where: { schedule_id: scheduleId },
    });
  }
}