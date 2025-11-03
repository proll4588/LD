import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { PrismaService } from '../prisma/prisma.service';
import { HomeworkSubmissionsService } from '../homework-submissions/homework-submissions.service';
import { HomeworkService } from '../homework/homework.service';
import { GradeType } from '@prisma/client';

@Injectable()
export class GradesService {
  constructor(
    private prisma: PrismaService,
    private homeworkSubmissionsService: HomeworkSubmissionsService,
    private homeworkService: HomeworkService,
  ) {}

  async create(createGradeDto: CreateGradeDto) {
    const {
      date,
      student_id,
      subject_id,
      teacher_id,
      grade_type,
      schedule_id,
      ...rest
    } = createGradeDto as any;
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new BadRequestException('Invalid date');
    }

    // Check if grade already exists for this student, subject, date and schedule
    // If it exists, update it instead of creating a new one
    const existingGradeWhere: any = {
      student_id,
      subject_id,
      grade_type,
    };
    
    if (schedule_id) {
      existingGradeWhere.schedule_id = schedule_id;
    } else {
      // If no schedule_id, match by date (normalize to day)
      const startOfDay = new Date(parsedDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(parsedDate);
      endOfDay.setHours(23, 59, 59, 999);
      existingGradeWhere.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const existingGrade = await this.prisma.grade.findFirst({
      where: existingGradeWhere,
    });

    if (existingGrade) {
      // Update existing grade
      return this.prisma.grade.update({
        where: { id: existingGrade.id },
        data: {
          grade: rest.grade,
          comment: rest.comment ?? null,
          teacher_id,
        },
      });
    }

    // Resolve class via teacher assignment and student enrollment
    const studentEnrollments =
      await this.prisma.studentClassEnrollment.findMany({
        where: { student_id },
      });
    if (studentEnrollments.length === 0)
      throw new BadRequestException('Student is not enrolled in any class');
    const classIds = studentEnrollments.map((e) => e.class_id);
    const assignment = await this.prisma.teacherSubjectAssignment.findFirst({
      where: { teacher_id, subject_id, class_id: { in: classIds } },
      select: { class_id: true },
    });
    if (!assignment)
      throw new BadRequestException(
        'No matching teacher-subject assignment for this class',
      );
    const classId = assignment.class_id;

    // Load class and periods
    const cls = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { academic_year: true, periods: true },
    });
    if (!cls) throw new BadRequestException('Class not found');
    const inYear =
      parsedDate >= (cls.academic_year?.start_date as unknown as Date) &&
      parsedDate <= (cls.academic_year?.end_date as unknown as Date);
    if (!inYear)
      throw new BadRequestException('Date is out of academic year range');

    const periods = cls.periods ?? [];
    const containsInAny = periods.some(
      (p) =>
        parsedDate >= (p.start_date as unknown as Date) &&
        parsedDate <= (p.end_date as unknown as Date),
    );
    // All grades must be inside any period
    if (!containsInAny)
      throw new BadRequestException(
        'Date is outside configured periods for this class',
      );

    if (grade_type === 'term') {
      // Must be inside exactly one period of active grading mode
      const activeType = cls.grading_mode ?? undefined;
      const p = periods.find(
        (p) =>
          (!activeType || p.period_type === activeType) &&
          parsedDate >= (p.start_date as unknown as Date) &&
          parsedDate <= (p.end_date as unknown as Date),
      );
      if (!p)
        throw new BadRequestException(
          'Term grade must be within a configured period',
        );

      // Ensure only one term grade per student+subject+period (regardless of teacher)
      const existingTerm = await this.prisma.grade.findFirst({
        where: {
          student_id,
          subject_id,
          grade_type: GradeType.term,
          date: {
            gte: p.start_date as unknown as Date,
            lte: p.end_date as unknown as Date,
          },
        },
      });
      if (existingTerm) {
        throw new BadRequestException(
          'Term grade already exists for this period',
        );
      }
    }

    let finalGradeValue: string | undefined;
    if (grade_type === 'final') {
      // Must be within academic year
      if (!inYear)
        throw new BadRequestException(
          'Final grade must be within academic year',
        );
      // Compute final from term grades of active grading mode
      const activeType = cls.grading_mode ?? undefined;
      const modePeriods = activeType
        ? periods.filter((p) => p.period_type === activeType)
        : periods;
      if (!modePeriods.length)
        throw new BadRequestException('No periods configured to compute final');
      const [minStart, maxEnd] = [
        modePeriods.reduce(
          (m, p) => (p.start_date < m ? p.start_date : m),
          modePeriods[0].start_date,
        ),
        modePeriods.reduce(
          (m, p) => (p.end_date > m ? p.end_date : m),
          modePeriods[0].end_date,
        ),
      ] as unknown as [Date, Date];
      const termGrades = await this.prisma.grade.findMany({
        where: {
          student_id,
          subject_id,
          grade_type: GradeType.term,
          date: {
            gte: minStart as unknown as Date,
            lte: maxEnd as unknown as Date,
          },
        },
        orderBy: { date: 'asc' },
      });
      if (!termGrades.length) {
        throw new BadRequestException(
          'Cannot set final grade without term grades',
        );
      }
      // Average numeric values only
      const nums = termGrades
        .map((g) => Number(g.grade))
        .filter((n) => Number.isFinite(n));
      if (!nums.length) {
        throw new BadRequestException(
          'Term grades are not numeric, cannot compute final',
        );
      }
      const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
      finalGradeValue = String(Math.round(avg));
    }

    // If schedule_id is provided, validate ownership and sync date/subject/teacher if needed
    let scheduleDate: Date | null = null;
    if (schedule_id) {
      const sched = await this.prisma.schedule.findUnique({
        where: { id: schedule_id },
        include: { assignment: true },
      });
      if (!sched) throw new BadRequestException('Schedule not found');
      if (sched.assignment.teacher_id !== teacher_id)
        throw new BadRequestException('Teacher does not own this lesson');
      if (sched.assignment.subject_id !== subject_id)
        throw new BadRequestException('Subject does not match lesson');
      scheduleDate = sched.lesson_date as unknown as Date;
    }

    return this.prisma.grade.create({
      data: {
        student_id,
        subject_id,
        teacher_id,
        grade:
          grade_type === 'final' && finalGradeValue
            ? finalGradeValue
            : rest.grade,
        grade_type,
        comment: rest.comment ?? null,
        date: scheduleDate ?? parsedDate,
        schedule_id: schedule_id ?? null,
      },
    });
  }

  async getGradebook(
    classId: number,
    startDate?: string,
    endDate?: string,
    subjectId?: number,
    teacherId?: number,
  ) {
    let start: Date;
    let end: Date;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      const cls = await this.prisma.class.findUnique({
        where: { id: classId },
        include: { academic_year: true },
      });
      if (cls?.academic_year) {
        start = new Date(cls.academic_year.start_date as unknown as string);
        end = new Date(cls.academic_year.end_date as unknown as string);
      } else {
        // fallback: current academic year by calendar
        const now = new Date();
        const y = now.getFullYear();
        start = new Date(y, 8, 1); // 1 Sep
        end = new Date(y + 1, 6, 1); // 1 Jul next year
      }
    }

    const enrollments = await this.prisma.studentClassEnrollment.findMany({
      where: { class_id: classId },
      include: { student: true },
      orderBy: { student_id: 'asc' },
    });
    const students = enrollments.map((e) => e.student);

    // Реальные уроки
    const realSchedules = await this.prisma.schedule.findMany({
      where: {
        lesson_date: { gte: start, lte: end },
        assignment: {
          class_id: classId,
          ...(subjectId ? { subject_id: subjectId } : {}),
          ...(teacherId ? { teacher_id: teacherId } : {}),
        },
      },
      select: {
        id: true,
        lesson_date: true,
        lesson_number: true,
        assignment_id: true,
        assignment: {
          select: { subject_id: true, subject: { select: { name: true } } },
        },
      },
      orderBy: [{ lesson_date: 'asc' }, { lesson_number: 'asc' }],
    });

    // Колонки из реального расписания (уникальные по дню/уроку/предмету)
    // Используем локальную дату (YYYY-MM-DD), чтобы избежать UTC-сдвигов и дублей
    const dayKey = (d: Date) => {
      const local = new Date(d);
      const y = local.getFullYear();
      const m = String(local.getMonth() + 1).padStart(2, '0');
      const day = String(local.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };
    const usedKeys = new Set<string>();
    const columns: {
      scheduleId: number;
      date: Date;
      dateKey: string;
      lesson_number: number;
      subject_id: number;
      subject_name?: string;
    }[] = [];
    for (const s of realSchedules) {
      const key = `${dayKey(s.lesson_date)}_${s.lesson_number}_${s.assignment.subject_id}`;
      if (usedKeys.has(key)) continue;
      usedKeys.add(key);
      columns.push({
        scheduleId: s.id,
        date: s.lesson_date,
        dateKey: dayKey(s.lesson_date),
        lesson_number: s.lesson_number,
        subject_id: s.assignment.subject_id,
        subject_name: s.assignment.subject?.name ?? undefined,
      });
    }

    // Добираем недостающие слоты по шаблонам расписания за учебный период
    const templates = await this.prisma.scheduleTemplate.findMany({
      where: {
        class_id: classId,
        ...(subjectId ? { assignment: { subject_id: subjectId } } : {}),
        ...(teacherId ? { assignment: { teacher_id: teacherId } } : {}),
      },
      include: {
        assignment: {
          select: { subject_id: true, subject: { select: { name: true } } },
        },
      },
      orderBy: [{ day_of_week: 'asc' }, { lesson_number: 'asc' }],
    });

    // Генерируем колонки по шаблонам: для каждого шаблона найдём первую дату и шагом 7 дней пройдём весь период
    const iterStart = new Date(start);
    iterStart.setHours(0, 0, 0, 0);
    const iterEnd = new Date(end);
    iterEnd.setHours(23, 59, 59, 999);

    const normalizeToDayKey = (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const startNorm = normalizeToDayKey(iterStart);

    const getFirstDateForTemplate = (base: Date, templateDay: number) => {
      // base: понедельник? Нет, это любая дата. Нам нужно вычислить смещение до нужного templateDay (1..7), где 1=пн,7=вс
      const jsBase = base.getDay(); // 0..6 (0=вс)
      const baseTemplateDay = jsBase === 0 ? 7 : jsBase; // 1..7
      let diff = templateDay - baseTemplateDay; // -6..+6
      if (diff < 0) diff += 7; // сделать в будущее
      const first = new Date(base);
      first.setDate(first.getDate() + diff);
      first.setHours(0, 0, 0, 0);
      return first;
    };

    for (const t of templates) {
      let d = getFirstDateForTemplate(startNorm, t.day_of_week);
      while (d <= iterEnd) {
        const dateStr = dayKey(d);
        const key = `${dateStr}_${t.lesson_number}_${t.assignment.subject_id}`;
        if (!usedKeys.has(key)) {
          usedKeys.add(key);
          columns.push({
            scheduleId: 0,
            date: new Date(d),
            dateKey: dateStr,
            lesson_number: t.lesson_number,
            subject_id: t.assignment.subject_id,
            subject_name: t.assignment.subject?.name ?? undefined,
          });
        }
        // +7 дней
        const next = new Date(d);
        next.setDate(next.getDate() + 7);
        next.setHours(0, 0, 0, 0);
        d = next;
      }
    }

    // Отсортируем итоговые колонки по дате и номеру урока
    columns.sort(
      (a, b) =>
        a.date.getTime() - b.date.getTime() ||
        a.lesson_number - b.lesson_number,
    );

    // Fallback: если шаблоны есть, а колонок нет — генерируем 8 недель от старта по каждому шаблону
    if (columns.length === 0 && templates.length > 0) {
      const fallbackEnd = new Date(startNorm);
      fallbackEnd.setDate(fallbackEnd.getDate() + 7 * 8);
      for (const t of templates) {
        let d = getFirstDateForTemplate(startNorm, t.day_of_week);
        while (d <= fallbackEnd && d <= iterEnd) {
          const dateStr = dayKey(d);
          const key = `${dateStr}_${t.lesson_number}_${t.assignment.subject_id}`;
          if (!usedKeys.has(key)) {
            usedKeys.add(key);
            columns.push({
              scheduleId: 0,
              date: new Date(d),
              dateKey: dateStr,
              lesson_number: t.lesson_number,
              subject_id: t.assignment.subject_id,
            });
          }
          const next = new Date(d);
          next.setDate(next.getDate() + 7);
          next.setHours(0, 0, 0, 0);
          d = next;
        }
      }
      columns.sort(
        (a, b) =>
          a.date.getTime() - b.date.getTime() ||
          a.lesson_number - b.lesson_number,
      );
    }

    const grades = await this.prisma.grade.findMany({
      where: {
        student_id: { in: students.map((s) => s.id) },
        date: { gte: start, lte: end },
        ...(subjectId ? { subject_id: subjectId } : {}),
      },
      include: {
        schedule: {
          select: {
            id: true,
            lesson_number: true,
            lesson_date: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    // columns уже сформированы выше

    const grid: Record<number, Record<string, string>> = {};
    const commentsMap: Record<number, Record<string, string>> = {};
    students.forEach((st) => (grid[st.id] = {}));
    students.forEach((st) => (commentsMap[st.id] = {}));
    for (const g of grades) {
      const dateObj = new Date(g.date as Date);
      const dk = dayKey(dateObj);
      const gradeWithSchedule = g as any;
      let ln = gradeWithSchedule.schedule?.lesson_number as number | undefined;

      if (!ln) {
        // Legacy grade without schedule_id: попытка сопоставить по колонкам этого предмета и дня
        const col = columns.find(
          (c) => c.dateKey === dk && c.subject_id === g.subject_id,
        );
        ln = col?.lesson_number ?? 1;
      }
      const key = `${dk}_${ln}`;
      grid[g.student_id][key] = g.grade;
      const gc = (g as unknown as { comment?: string }).comment;
      if (gc) {
        commentsMap[g.student_id][key] = gc;
      }
    }

    // compute averages per student (parse composite like 5/3)
    const parseParts = (val: string): number[] => {
      return val
        .split('/')
        .map((p) => p.trim())
        .map((p) => Number(p))
        .filter((n) => Number.isFinite(n) && n > 0);
    };

    const averages: Record<number, number> = {};
    for (const st of students) {
      const vals: number[] = [];
      const row = grid[st.id] || {};
      Object.values(row).forEach((v) => {
        vals.push(...parseParts(v));
      });
      if (vals.length) {
        averages[st.id] = Number(
          (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2),
        );
      } else {
        averages[st.id] = 0;
      }
    }

    return { students, columns, grid, comments: commentsMap, averages };
  }

  async getPeriods(classId: number) {
    // Fetch class with academic year and configured periods
    const cls = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { academic_year: true, periods: true },
    });
    if (!cls) throw new NotFoundException('Class not found');
    const mk = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const quarters = (cls.periods || [])
      .filter((p) => p.period_type === 'quarter')
      .sort((a, b) => a.index - b.index)
      .map((p) => ({
        id: `Q${p.index}`,
        name: `${p.index} четверть`,
        startDate: mk(p.start_date as unknown as Date),
        endDate: mk(p.end_date as unknown as Date),
      }));
    const semesters = (cls.periods || [])
      .filter((p) => p.period_type === 'semester')
      .sort((a, b) => a.index - b.index)
      .map((p) => ({
        id: `S${p.index}`,
        name: `${p.index} полугодие`,
        startDate: mk(p.start_date as unknown as Date),
        endDate: mk(p.end_date as unknown as Date),
      }));
    const year = cls.academic_year
      ? {
          id: 'Y',
          name: 'Год',
          startDate: mk(cls.academic_year.start_date as unknown as Date),
          endDate: mk(cls.academic_year.end_date as unknown as Date),
        }
      : (() => {
          const now = new Date();
          const baseYear =
            now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
          const start = new Date(baseYear, 8, 1);
          const end = new Date(baseYear + 1, 6, 1);
          return {
            id: 'Y',
            name: 'Год',
            startDate: mk(start),
            endDate: mk(end),
          };
        })();
    return { quarters, semesters, year };
  }

  findAll() {
    return this.prisma.grade.findMany({
      include: {
        student: true,
        subject: true,
        teacher: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.grade.findUnique({
      where: { id },
      include: {
        student: true,
        subject: true,
        teacher: true,
      },
    });
  }

  update(id: number, updateGradeDto: UpdateGradeDto) {
    return this.prisma.$transaction(async (tx) => {
      // If date/type changes, validate against class periods as in create
      const existing = await tx.grade.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('Grade not found');

      const next = { ...existing, ...updateGradeDto } as any;
      const parsedDate = new Date(next.date ?? existing.date);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new BadRequestException('Invalid date');
      }

      // Resolve class via teacher assignment and student enrollment
      const studentEnrollments = await tx.studentClassEnrollment.findMany({
        where: { student_id: next.student_id ?? existing.student_id },
      });
      if (studentEnrollments.length === 0)
        throw new BadRequestException('Student is not enrolled in any class');
      const classIds = studentEnrollments.map((e) => e.class_id);
      const assignment = await tx.teacherSubjectAssignment.findFirst({
        where: {
          teacher_id: next.teacher_id ?? existing.teacher_id,
          subject_id: next.subject_id ?? existing.subject_id,
          class_id: { in: classIds },
        },
        select: { class_id: true },
      });
      if (!assignment)
        throw new BadRequestException(
          'No matching teacher-subject assignment for this class',
        );
      const classId = assignment.class_id;

      const cls = await tx.class.findUnique({
        where: { id: classId },
        include: { academic_year: true, periods: true },
      });
      if (!cls) throw new BadRequestException('Class not found');
      const inYear =
        parsedDate >= (cls.academic_year?.start_date as unknown as Date) &&
        parsedDate <= (cls.academic_year?.end_date as unknown as Date);
      if (!inYear)
        throw new BadRequestException('Date is out of academic year range');

      const periods = cls.periods ?? [];
      const containsInAny = periods.some(
        (p) =>
          parsedDate >= (p.start_date as unknown as Date) &&
          parsedDate <= (p.end_date as unknown as Date),
      );
      if (!containsInAny)
        throw new BadRequestException(
          'Date is outside configured periods for this class',
        );

      if ((next.grade_type ?? existing.grade_type) === 'term') {
        const activeType = cls.grading_mode ?? undefined;
        const p = periods.find(
          (p) =>
            (!activeType || p.period_type === activeType) &&
            parsedDate >= (p.start_date as unknown as Date) &&
            parsedDate <= (p.end_date as unknown as Date),
        );
        if (!p)
          throw new BadRequestException(
            'Term grade must be within a configured period',
          );
        // Prevent duplicates in the new period window (excluding self)
        const existingTerm = await tx.grade.findFirst({
          where: {
            id: { not: id },
            student_id: next.student_id ?? existing.student_id,
            subject_id: next.subject_id ?? existing.subject_id,
            grade_type: GradeType.term,
            date: {
              gte: p.start_date as unknown as Date,
              lte: p.end_date as unknown as Date,
            },
          },
        });
        if (existingTerm) {
          throw new BadRequestException(
            'Term grade already exists for this period',
          );
        }
      }

      return tx.grade.update({ where: { id }, data: updateGradeDto });
    });
  }

  remove(id: number) {
    return this.prisma.grade.delete({ where: { id } });
  }

  async getStudentGradebook(
    studentId: number,
    startDate?: string,
    endDate?: string,
  ) {
    // Получаем все предметы студента через его классы
    const enrollments = await this.prisma.studentClassEnrollment.findMany({
      where: { student_id: studentId },
      include: {
        class: {
          include: {
            academic_year: true,
            teacher_assignments: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
    });

    if (enrollments.length === 0) {
      return { subjects: [], columns: [], grid: {}, averages: {} };
    }

    // Получаем уникальные предметы
    const subjectsMap = new Map<number, { id: number; name: string }>();
    enrollments.forEach((enrollment) => {
      enrollment.class.teacher_assignments.forEach((assignment) => {
        if (!subjectsMap.has(assignment.subject.id)) {
          subjectsMap.set(assignment.subject.id, {
            id: assignment.subject.id,
            name: assignment.subject.name,
          });
        }
      });
    });
    const subjects = Array.from(subjectsMap.values());

    // Определяем диапазон дат
    let start: Date;
    let end: Date;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      // По умолчанию берем текущий учебный год
      const cls = enrollments[0].class;
      if (cls.academic_year) {
        start = cls.academic_year.start_date as unknown as Date;
        end = cls.academic_year.end_date as unknown as Date;
      } else {
        // Fallback: текущий учебный год (сентябрь - июнь)
        const now = new Date();
        const baseYear =
          now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
        start = new Date(baseYear, 8, 1); // 1 сентября
        end = new Date(baseYear + 1, 5, 30); // 30 июня
      }
    }

    // Получаем все оценки студента за период
    const grades = await this.prisma.grade.findMany({
      where: {
        student_id: studentId,
        date: { gte: start, lte: end },
      },
      include: {
        subject: true,
      },
      orderBy: { date: 'asc' },
    });

    // Формируем уникальные даты (колонки)
    const datesSet = new Set<string>();
    const dayKey = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    grades.forEach((g) => {
      datesSet.add(dayKey(g.date));
    });

    const columns = Array.from(datesSet)
      .sort()
      .map((dateStr) => ({
        date: dateStr,
        displayDate: new Date(dateStr).toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: '2-digit',
        }),
      }));

    // Формируем сетку: subject_id -> date -> grades
    const grid: Record<number, Record<string, string>> = {};
    const commentsMap: Record<number, Record<string, string>> = {};

    subjects.forEach((subject) => {
      grid[subject.id] = {};
      commentsMap[subject.id] = {};
    });

    grades.forEach((g) => {
      const dk = dayKey(g.date);
      const subjectId = g.subject_id;

      // Если в один день несколько оценок, объединяем их через /
      if (grid[subjectId][dk]) {
        grid[subjectId][dk] += `/${g.grade}`;
      } else {
        grid[subjectId][dk] = g.grade;
      }

      // Добавляем комментарий если есть
      const gc = (g as unknown as { comment?: string }).comment;
      if (gc) {
        if (commentsMap[subjectId][dk]) {
          commentsMap[subjectId][dk] += `; ${gc}`;
        } else {
          commentsMap[subjectId][dk] = gc;
        }
      }
    });

    // Вычисляем средние баллы по предметам
    const parseParts = (val: string): number[] => {
      return val
        .split('/')
        .map((p) => p.trim())
        .map((p) => Number(p))
        .filter((n) => Number.isFinite(n) && n > 0);
    };

    const averages: Record<number, number> = {};
    subjects.forEach((subject) => {
      const vals: number[] = [];
      const row = grid[subject.id] || {};
      Object.values(row).forEach((v) => {
        vals.push(...parseParts(v));
      });
      if (vals.length) {
        averages[subject.id] = Number(
          (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2),
        );
      } else {
        averages[subject.id] = 0;
      }
    });

    return { subjects, columns, grid, comments: commentsMap, averages };
  }

  async createOrUpdateHomeworkGrade(
    homeworkSubmissionId: number,
    teacherId: number,
    gradeValue: string,
    comment?: string,
  ) {
    const submission = await this.prisma.homeworkSubmission.findUnique({
      where: { id: homeworkSubmissionId },
      include: {
        homework: { include: { schedule: { include: { assignment: true } } } },
      },
    });

    if (!submission) {
      throw new NotFoundException(
        `Homework submission with ID ${homeworkSubmissionId} not found.`,
      );
    }

    const studentId = submission.student_id;
    const subjectId = submission.homework.schedule.assignment.subject_id;

    // Check if a grade for this homework submission already exists
    // We'll define a homework grade as unique by student, subject, teacher, and grade_type 'homework'
    // This might need refinement if a student can get multiple grades for the same homework
    const existingGrade = await this.prisma.grade.findFirst({
      where: {
        student_id: studentId,
        subject_id: subjectId,
        teacher_id: teacherId,
        grade_type: GradeType.homework,
        // Potentially add a link to homework_id or submission_id if schema allowed
      },
      orderBy: { created_at: 'desc' }, // Get the most recent one if multiple exist
    });

    const gradeData = {
      student_id: studentId,
      subject_id: subjectId,
      teacher_id: teacherId,
      grade: gradeValue,
      grade_type: GradeType.homework,
      date: new Date(),
      comment: comment || null,
    };

    if (existingGrade) {
      return this.prisma.grade.update({
        where: { id: existingGrade.id },
        data: gradeData,
      });
    } else {
      return this.prisma.grade.create({
        data: gradeData,
      });
    }
  }
}
