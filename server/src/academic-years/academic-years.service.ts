import { Injectable } from '@nestjs/common';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AcademicYearsService {
  constructor(private prisma: PrismaService) {}

  create(createAcademicYearDto: CreateAcademicYearDto) {
    const { start_date, end_date, ...rest } = createAcademicYearDto;
    return this.prisma.academicYear.create({
      data: {
        ...rest,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
      },
    });
  }

  findAll() {
    return this.prisma.academicYear.findMany();
  }

  findOne(id: number) {
    return this.prisma.academicYear.findUnique({ where: { id } });
  }

  update(id: number, updateAcademicYearDto: UpdateAcademicYearDto) {
    const { start_date, end_date, ...rest } = updateAcademicYearDto;
    const dataToUpdate: any = { ...rest };

    if (start_date) {
      dataToUpdate.start_date = new Date(start_date);
    }
    if (end_date) {
      dataToUpdate.end_date = new Date(end_date);
    }

    return this.prisma.academicYear.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  remove(id: number) {
    return this.prisma.academicYear.delete({ where: { id } });
  }
}