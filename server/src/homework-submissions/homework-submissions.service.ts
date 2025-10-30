import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@Injectable()
export class HomeworkSubmissionsService {
  constructor(private prisma: PrismaService) {}

  async createOrUpdate(dto: CreateSubmissionDto, studentId: number) {
    const { homework_id, content, attachment_url } = dto;

    // 1. Verify the homework exists and get the classId it belongs to.
    const homework = await this.prisma.homework.findUnique({
      where: { id: homework_id },
      include: { schedule: { include: { assignment: true } } },
    });

    if (!homework) {
      throw new NotFoundException('Homework not found.');
    }

    const classId = homework.schedule.assignment.class_id;

    // 2. Verify the student is enrolled in that class.
    const enrollment = await this.prisma.studentClassEnrollment.findUnique({
      where: {
        student_id_class_id: {
          student_id: studentId,
          class_id: classId,
        },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('You are not enrolled in the class for this homework.');
    }

    // 3. Upsert the submission
    const existingSubmission = await this.prisma.homeworkSubmission.findFirst({
        where: { homework_id, student_id: studentId }
    });

    if (existingSubmission) {
        // Update existing
        return this.prisma.homeworkSubmission.update({
            where: { id: existingSubmission.id },
            data: { content, attachment_url, submission_date: new Date() }
        });
    } else {
        // Create new
        return this.prisma.homeworkSubmission.create({
            data: {
                homework_id,
                student_id: studentId,
                content,
                attachment_url,
            }
        });
    }
  }

  async getSubmissionsForHomework(homeworkId: number) {
    // Verify homework exists
    const homework = await this.prisma.homework.findUnique({
      where: { id: homeworkId },
    });

    if (!homework) {
      throw new NotFoundException(`Homework with ID ${homeworkId} not found.`);
    }

    return this.prisma.homeworkSubmission.findMany({
      where: { homework_id: homeworkId },
      include: {
        student: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            middle_name: true,
            login: true,
          },
        },
      },
      orderBy: { submission_date: 'asc' },
    });
  }
}
