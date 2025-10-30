import { Injectable, NotFoundException } from '@nestjs/common';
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

  create(createGradeDto: CreateGradeDto) {
    return this.prisma.grade.create({ data: createGradeDto });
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
    return this.prisma.grade.update({
      where: { id },
      data: updateGradeDto,
    });
  }

  remove(id: number) {
    return this.prisma.grade.delete({ where: { id } });
  }

  async createOrUpdateHomeworkGrade(
    homeworkSubmissionId: number,
    teacherId: number,
    gradeValue: string,
    comment?: string,
  ) {
    const submission = await this.prisma.homeworkSubmission.findUnique({
      where: { id: homeworkSubmissionId },
      include: { homework: { include: { schedule: { include: { assignment: true } } } } },
    });

    if (!submission) {
      throw new NotFoundException(`Homework submission with ID ${homeworkSubmissionId} not found.`);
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