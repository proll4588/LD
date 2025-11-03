import { Injectable } from '@nestjs/common';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { CreateScheduleTemplateDto } from './dto/create-schedule-template.dto';
import { UpdateScheduleTemplateDto } from './dto/update-schedule-template.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  async getMySchedule(user: any, startDate?: string, endDate?: string) {
    // Определяем диапазон дат (по умолчанию текущая неделя)
    const now = new Date();
    const start = startDate ? new Date(startDate) : this.getWeekStart(now);
    const end = endDate ? new Date(endDate) : this.getWeekEnd(now);

    // Получаем классы пользователя
    let classIds: number[] = [];
    const userId = user?.userId || user?.id;

    if (!userId || !user?.role) {
      return [];
    }

    let assignmentIds: number[] = [];

    if (user.role === Role.teacher) {
      const assignments = await this.prisma.teacherSubjectAssignment.findMany({
        where: { teacher_id: userId },
        select: { id: true, class_id: true },
      });
      assignmentIds = assignments.map((a) => a.id);
      classIds = [...new Set(assignments.map((a) => a.class_id))];
    } else if (user.role === Role.student) {
      const enrollments = await this.prisma.studentClassEnrollment.findMany({
        where: { student_id: userId },
        select: { class_id: true },
      });
      classIds = enrollments.map((e) => e.class_id);
    }

    if (classIds.length === 0) {
      return [];
    }

    // Получаем шаблоны расписания для этих классов
    // Для учителя фильтруем только по его назначениям (assignments)
    const templatesWhere: any = { class_id: { in: classIds } };
    if (user.role === Role.teacher) {
      templatesWhere.assignment_id = { in: assignmentIds };
    }

    const templates = await this.prisma.scheduleTemplate.findMany({
      where: templatesWhere,
      include: {
        assignment: {
          include: {
            teacher: true,
            class: true,
            subject: true,
          },
        },
      },
      orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
    });

    // Генерируем расписание для каждой недели в диапазоне
    const schedule: any[] = [];
    const currentDate = new Date(start);

    while (currentDate <= end) {
      const dayOfWeek = currentDate.getDay() === 0 ? 7 : currentDate.getDay(); // Воскресенье = 7

      for (const template of templates) {
        if (template.day_of_week === dayOfWeek) {
          const lessonDate = new Date(currentDate);
          lessonDate.setHours(8, 0, 0, 0); // Начало первого урока

          schedule.push({
            id: `template_${template.id}_${currentDate.toISOString()}`,
            lesson_date: lessonDate,
            lesson_number: template.lesson_number,
            room_number: template.room_number,
            lesson_topic: null,
            assignment: template.assignment,
            assignment_id: template.assignment_id,
            homework: [], // Домашние задания будут из реального расписания
          });
        }
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Также получаем домашние задания из реального расписания за этот период
    // Для учителя фильтруем только по его назначениям (assignments)
    const realSchedulesWhere: any = {
      lesson_date: { gte: start, lte: end },
    };
    if (user.role === Role.teacher) {
      realSchedulesWhere.assignment_id = { in: assignmentIds };
    } else {
      realSchedulesWhere.assignment = {
        class_id: { in: classIds },
      };
    }

    const realSchedules = await this.prisma.schedule.findMany({
      where: realSchedulesWhere,
      include: {
        assignment: {
          include: {
            teacher: true,
            class: true,
            subject: true,
          },
        },
        homework: {
          include: {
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
        },
        attendance: true,
      },
    });

    // Удаляем из шаблонов слоты, для которых уже есть реальные записи
    const toLocalDayKey = (d: Date) => {
      const dd = new Date(d);
      const yyyy = dd.getFullYear();
      const mm = String(dd.getMonth() + 1).padStart(2, '0');
      const day = String(dd.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${day}`;
    };
    const realKeys = new Set(
      realSchedules.map((r: any) =>
        `${toLocalDayKey(r.lesson_date)}_${r.assignment_id}_${r.lesson_number}`,
      ),
    );

    const templatesWithoutDuplicates = schedule.filter((tpl: any) => {
      const key = `${toLocalDayKey(tpl.lesson_date)}_${tpl.assignment_id}_${tpl.lesson_number}`;
      return !realKeys.has(key);
    });

    // Объединяем реальное расписание с очищенными шаблонами
    return [...templatesWithoutDuplicates, ...realSchedules].sort((a, b) => {
      const dateCompare =
        new Date(a.lesson_date).getTime() - new Date(b.lesson_date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return a.lesson_number - b.lesson_number;
    });
  }

  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - (day === 0 ? 6 : day - 1); // Понедельник = начало недели
    return new Date(d.setDate(diff));
  }

  private getWeekEnd(date: Date): Date {
    const start = this.getWeekStart(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 6); // Воскресенье
    return end;
  }

  async create(createScheduleDto: CreateScheduleDto) {
    const { lesson_date, assignment_id, lesson_number, room_number, lesson_topic } = createScheduleDto;
    const date = new Date(lesson_date);
    const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    // Проверяем существование записи на тот же день/номер/назначение
    const existing = await this.prisma.schedule.findFirst({
      where: {
        assignment_id,
        lesson_number,
        lesson_date: { gte: dayStart, lt: dayEnd },
      },
      include: {
        assignment: {
          include: { teacher: true, class: true, subject: true },
        },
      },
    });

    if (existing) {
      // Обновим комнату/тему, если переданы, и вернём существующую запись
      if (room_number || lesson_topic) {
        return this.prisma.schedule.update({
          where: { id: existing.id },
          data: {
            room_number: room_number ?? existing.room_number,
            lesson_topic: lesson_topic ?? existing.lesson_topic,
          },
          include: {
            assignment: { include: { teacher: true, class: true, subject: true } },
          },
        });
      }
      return existing;
    }

    // Создаём новую запись
    return this.prisma.schedule.create({
      data: {
        assignment_id,
        lesson_number,
        lesson_date: date,
        room_number,
        lesson_topic,
      },
      include: {
        assignment: { include: { teacher: true, class: true, subject: true } },
      },
    });
  }

  async ensure(createScheduleDto: CreateScheduleDto) {
    const { lesson_date, assignment_id, lesson_number, room_number, lesson_topic } = createScheduleDto;
    const date = new Date(lesson_date);
    const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    const existing = await this.prisma.schedule.findFirst({
      where: {
        assignment_id,
        lesson_number,
        lesson_date: { gte: dayStart, lt: dayEnd },
      },
      include: {
        assignment: {
          include: { teacher: true, class: true, subject: true },
        },
      },
    });

    if (existing) {
      if (room_number || lesson_topic) {
        return this.prisma.schedule.update({
          where: { id: existing.id },
          data: {
            room_number: room_number ?? existing.room_number,
            lesson_topic: lesson_topic ?? existing.lesson_topic,
          },
          include: {
            assignment: { include: { teacher: true, class: true, subject: true } },
          },
        });
      }
      return existing;
    }

    return this.create(createScheduleDto);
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

  // Методы для работы с шаблонами расписания
  async getScheduleTemplate(classId: number) {
    return this.prisma.scheduleTemplate.findMany({
      where: { class_id: classId },
      include: {
        assignment: {
          include: {
            teacher: true,
            class: true,
            subject: true,
          },
        },
      },
      orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
    });
  }

  async createScheduleTemplate(dto: CreateScheduleTemplateDto) {
    return this.prisma.scheduleTemplate.create({
      data: {
        class_id: dto.class_id,
        day_of_week: dto.day_of_week,
        lesson_number: dto.lesson_number,
        assignment_id: dto.assignment_id,
        room_number: dto.room_number,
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
    });
  }

  async updateScheduleTemplate(id: number, dto: UpdateScheduleTemplateDto) {
    return this.prisma.scheduleTemplate.update({
      where: { id },
      data: dto,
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

  async deleteScheduleTemplate(id: number) {
    return this.prisma.scheduleTemplate.delete({ where: { id } });
  }

  async deleteScheduleTemplateByPosition(
    classId: number,
    dayOfWeek: number,
    lessonNumber: number,
  ) {
    return this.prisma.scheduleTemplate.deleteMany({
      where: {
        class_id: classId,
        day_of_week: dayOfWeek,
        lesson_number: lessonNumber,
      },
    });
  }
}
