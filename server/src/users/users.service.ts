import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { password, ...userData } = createUserDto;

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    return this.prisma.user.create({
      data: {
        ...userData,
        password_hash: hashedPassword,
      },
    });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findOneByLogin(login: string) {
    return this.prisma.user.findUnique({ where: { login } });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    // Note: Password update logic should be handled separately and with care.
    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }

  getHomeworkForStudent(studentId: number) {
    return this.prisma.homework.findMany({
      where: {
        schedule: {
          assignment: {
            class: {
              student_enrollments: {
                some: {
                  student_id: studentId,
                },
              },
            },
          },
        },
      },
      include: {
        schedule: {
          include: {
            assignment: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  getGradesForStudent(studentId: number) {
    return this.prisma.grade.findMany({
      where: {
        student_id: studentId,
      },
      include: {
        subject: true,
        teacher: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  getScheduleForStudent(studentId: number) {
    return this.prisma.schedule.findMany({
      where: {
        assignment: {
          class: {
            student_enrollments: {
              some: {
                student_id: studentId,
              },
            },
          },
        },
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
      orderBy: {
        lesson_date: 'asc',
      },
    });
  }

  getAttendanceForStudent(studentId: number) {
    return this.prisma.attendance.findMany({
      where: {
        student_id: studentId,
      },
      include: {
        schedule: {
          include: {
            assignment: {
              include: {
                subject: true,
                class: true,
                teacher: true,
              },
            },
          },
        },
      },
      orderBy: {
        schedule: { lesson_date: 'desc' },
      },
    });
  }

  async getChildrenForParent(parentId: number) {
    const parent = await this.prisma.user.findUnique({
      where: { id: parentId, role: 'parent' },
      include: {
        children: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            middle_name: true,
            login: true,
            role: true,
          },
        },
      },
    });

    if (!parent) {
      throw new NotFoundException(`Parent with ID ${parentId} not found.`);
    }

    return parent.children;
  }
}
