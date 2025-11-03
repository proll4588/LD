import { Injectable, ForbiddenException } from '@nestjs/common';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HomeworkService {
  constructor(private prisma: PrismaService) {}

  async create(createHomeworkDto: CreateHomeworkDto, userId: number) {
    const { schedule_id, next_lesson_schedule_id, ...rest } = createHomeworkDto;

    const schedule = await this.prisma.schedule.findUnique({
      where: { id: schedule_id },
      include: { assignment: true },
    });

    if (!schedule || schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to create homework for this lesson.',
      );
    }

    // Если указан следующий урок, проверяем что он тоже принадлежит этому учителю
    if (next_lesson_schedule_id) {
      const nextLesson = await this.prisma.schedule.findUnique({
        where: { id: next_lesson_schedule_id },
        include: { assignment: true },
      });

      if (!nextLesson || nextLesson.assignment.teacher_id !== userId) {
        throw new ForbiddenException(
          'You are not allowed to set next lesson for this homework.',
        );
      }

      // Проверяем, что следующий урок - это действительно следующий урок того же предмета и класса
      if (
        nextLesson.assignment.subject_id !== schedule.assignment.subject_id ||
        nextLesson.assignment.class_id !== schedule.assignment.class_id
      ) {
        throw new ForbiddenException(
          'Next lesson must be for the same subject and class.',
        );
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

  findOne(id: number) {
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

  async update(
    id: number,
    updateHomeworkDto: UpdateHomeworkDto,
    userId: number,
  ) {
    const homework = await this.prisma.homework.findUnique({
      where: { id },
      include: { schedule: { include: { assignment: true } } },
    });

    if (!homework || homework.schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to update this homework.',
      );
    }

    const { next_lesson_schedule_id, ...rest } = updateHomeworkDto;
    const dataToUpdate: {
      description?: string;
      attachment_url?: string | null;
      next_lesson_schedule_id?: number | null;
    } = { ...rest };

    // Если указан следующий урок, проверяем что он принадлежит этому учителю
    if (next_lesson_schedule_id !== undefined) {
      if (next_lesson_schedule_id) {
        const nextLesson = await this.prisma.schedule.findUnique({
          where: { id: next_lesson_schedule_id },
          include: { assignment: true },
        });

        if (!nextLesson || nextLesson.assignment.teacher_id !== userId) {
          throw new ForbiddenException(
            'You are not allowed to set next lesson for this homework.',
          );
        }

        // Проверяем, что следующий урок - это действительно следующий урок того же предмета и класса
        if (
          nextLesson.assignment.subject_id !==
            homework.schedule.assignment.subject_id ||
          nextLesson.assignment.class_id !==
            homework.schedule.assignment.class_id
        ) {
          throw new ForbiddenException(
            'Next lesson must be for the same subject and class.',
          );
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

  async remove(id: number, userId: number) {
    const homework = await this.prisma.homework.findUnique({
      where: { id },
      include: { schedule: { include: { assignment: true } } },
    });

    if (!homework || homework.schedule.assignment.teacher_id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this homework.',
      );
    }

    return this.prisma.homework.delete({ where: { id } });
  }

  findAllForSchedule(scheduleId: number) {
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
}
