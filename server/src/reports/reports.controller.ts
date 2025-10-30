
import { Controller, Get, Param, ParseIntPipe, Query, UseGuards, BadRequestException } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('student-grades/:studentId')
  async getStudentGradesReport(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('subjectId') subjectId?: string,
    @Query('academicYearId') academicYearId?: string,
  ) {
    return this.reportsService.getStudentGradesReport(
      studentId,
      subjectId ? parseInt(subjectId, 10) : undefined,
      academicYearId ? parseInt(academicYearId, 10) : undefined,
    );
  }

  @Get('student-attendance/:studentId')
  async getStudentAttendanceReport(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    let start: Date | undefined;
    let end: Date | undefined;

    if (startDate) {
      start = new Date(startDate);
      if (isNaN(start.getTime())) {
        throw new BadRequestException('Invalid startDate format. Use YYYY-MM-DD.');
      }
    }
    if (endDate) {
      end = new Date(endDate);
      if (isNaN(end.getTime())) {
        throw new BadRequestException('Invalid endDate format. Use YYYY-MM-DD.');
      }
    }

    if (start && end && start > end) {
      throw new BadRequestException('startDate cannot be after endDate.');
    }

    return this.reportsService.getStudentAttendanceReport(studentId, start, end);
  }
}
