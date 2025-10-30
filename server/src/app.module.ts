import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { SubjectsModule } from './subjects/subjects.module';
import { ClassesModule } from './classes/classes.module';
import { AcademicYearsModule } from './academic-years/academic-years.module';
import { ScheduleModule } from './schedule/schedule.module';
import { HomeworkModule } from './homework/homework.module';
import { GradesModule } from './grades/grades.module';
import { AttendanceModule } from './attendance/attendance.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { AuthModule } from './auth/auth.module';
import { ParentStudentLinksModule } from './parent-student-links/parent-student-links.module';
import { ReportsModule } from './reports/reports.module';
import { HomeworkSubmissionsModule } from './homework-submissions/homework-submissions.module';

import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, UsersModule, SubjectsModule, ClassesModule, AcademicYearsModule, ScheduleModule, HomeworkModule, GradesModule, AttendanceModule, AnnouncementsModule, AuthModule, ParentStudentLinksModule, ReportsModule, HomeworkSubmissionsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
