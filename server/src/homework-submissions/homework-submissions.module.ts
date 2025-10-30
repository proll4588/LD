
import { Module } from '@nestjs/common';
import { HomeworkSubmissionsService } from './homework-submissions.service';
import { HomeworkSubmissionsController } from './homework-submissions.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { HomeworkModule } from '../homework/homework.module'; // Needed for homework details

@Module({
  imports: [PrismaModule, HomeworkModule],
  controllers: [HomeworkSubmissionsController],
  providers: [HomeworkSubmissionsService],
  exports: [HomeworkSubmissionsService], // Export so other modules can use it
})
export class HomeworkSubmissionsModule {}
