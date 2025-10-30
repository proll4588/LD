import { Injectable } from '@nestjs/common';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  create(createAttendanceDto: CreateAttendanceDto) {
    return this.prisma.attendance.create({ data: createAttendanceDto });
  }

  findAll() {
    return this.prisma.attendance.findMany({
      include: {
        student: true,
        schedule: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.attendance.findUnique({
      where: { id },
      include: {
        student: true,
        schedule: true,
      },
    });
  }

  update(id: number, updateAttendanceDto: UpdateAttendanceDto) {
    return this.prisma.attendance.update({
      where: { id },
      data: updateAttendanceDto,
    });
  }

  remove(id: number) {
    return this.prisma.attendance.delete({ where: { id } });
  }
}