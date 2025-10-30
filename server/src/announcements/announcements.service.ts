import { Injectable } from '@nestjs/common';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnnouncementsService {
  constructor(private prisma: PrismaService) {}

  create(createAnnouncementDto: CreateAnnouncementDto, authorId: number) {
    const { target_class_id, ...rest } = createAnnouncementDto;
    return this.prisma.announcement.create({
      data: {
        ...rest,
        author: { connect: { id: authorId } },
        target_class: target_class_id ? { connect: { id: target_class_id } } : undefined,
      },
    });
  }

  findAll() {
    return this.prisma.announcement.findMany({
      include: {
        author: true,
        target_class: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.announcement.findUnique({
      where: { id },
      include: {
        author: true,
        target_class: true,
      },
    });
  }

  update(id: number, updateAnnouncementDto: UpdateAnnouncementDto) {
    return this.prisma.announcement.update({
      where: { id },
      data: updateAnnouncementDto,
    });
  }

  remove(id: number) {
    return this.prisma.announcement.delete({ where: { id } });
  }
}