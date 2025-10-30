import { Module } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';

import { PrismaModule } from '../prisma/prisma.module';
import { ClassesModule } from '../classes/classes.module';

@Module({
  imports: [PrismaModule, ClassesModule],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
