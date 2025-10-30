
import { Module } from '@nestjs/common';
import { ParentStudentLinksService } from './parent-student-links.service';
import { ParentStudentLinksController } from './parent-student-links.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ParentStudentLinksService],
  controllers: [ParentStudentLinksController],
})
export class ParentStudentLinksModule {}
