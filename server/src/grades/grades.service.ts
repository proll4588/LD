import { Injectable } from '@nestjs/common';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GradesService {
  constructor(private prisma: PrismaService) {}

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
}