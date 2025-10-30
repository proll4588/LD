
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ParentStudentLinksService {
  constructor(private prisma: PrismaService) {}

  async getParentsOfStudent(studentId: number) {
    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
      include: { parents: true },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    return student.parents;
  }

  async linkParentToStudent(studentId: number, parentId: number) {
    const [student, parent] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: studentId } }),
      this.prisma.user.findUnique({ where: { id: parentId } }),
    ]);

    if (!student || !parent) {
      throw new NotFoundException('Student or Parent not found');
    }

    if (student.role !== Role.student) {
      throw new BadRequestException('The specified student ID does not belong to a student.');
    }

    if (parent.role !== Role.parent) {
      throw new BadRequestException('The specified parent ID does not belong to a parent.');
    }

    return this.prisma.user.update({
      where: { id: studentId },
      data: {
        parents: {
          connect: { id: parentId },
        },
      },
    });
  }

  async unlinkParentFromStudent(studentId: number, parentId: number) {
    // First, check if the link exists
    const student = await this.prisma.user.findFirst({
        where: {
            id: studentId,
            parents: {
                some: {
                    id: parentId
                }
            }
        }
    });

    if (!student) {
        throw new NotFoundException(`Link between student ${studentId} and parent ${parentId} not found.`);
    }

    return this.prisma.user.update({
      where: { id: studentId },
      data: {
        parents: {
          disconnect: { id: parentId },
        },
      },
    });
  }
}
