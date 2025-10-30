import { Module } from '@nestjs/common';
import { GradesService } from './grades.service';
import { GradesController } from './grades.controller';

import { PrismaModule } from '../prisma/prisma.module';
import { HomeworkModule } from '../homework/homework.module';
import { HomeworkSubmissionsModule } from '../homework-submissions/homework-submissions.module';

@Module({
  imports: [PrismaModule, HomeworkModule, HomeworkSubmissionsModule],
  controllers: [GradesController],
  providers: [GradesService],
})
export class GradesModule {}
