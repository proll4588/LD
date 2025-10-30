import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { UpdateLessonAttendanceDto } from './dto/update-lesson-attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @Roles('teacher')
  create(@Body() createAttendanceDto: CreateAttendanceDto) {
    return this.attendanceService.create(createAttendanceDto);
  }

  @Get()
  findAll() {
    return this.attendanceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attendanceService.findOne(+id);
  }

  @Patch(':id')
  @Roles('teacher')
  update(
    @Param('id') id: string,
    @Body() updateAttendanceDto: UpdateAttendanceDto,
  ) {
    return this.attendanceService.update(+id, updateAttendanceDto);
  }

  @Delete(':id')
  @Roles('teacher')
  remove(@Param('id') id: string) {
    return this.attendanceService.remove(+id);
  }

  @Get('lesson/:scheduleId')
  @Roles('teacher')
  async getAttendanceForLesson(@Param('scheduleId', ParseIntPipe) scheduleId: number) {
    return this.attendanceService.getAttendanceForLesson(scheduleId);
  }

  @Patch('lesson/:scheduleId')
  @Roles('teacher')
  async updateLessonAttendance(
    @Param('scheduleId', ParseIntPipe) scheduleId: number,
    @Body() updateLessonAttendanceDto: UpdateLessonAttendanceDto,
  ) {
    // Ensure the scheduleId in the DTO matches the param for consistency
    if (scheduleId !== updateLessonAttendanceDto.scheduleId) {
      throw new BadRequestException('Schedule ID in body must match parameter.');
    }
    return this.attendanceService.updateLessonAttendance(scheduleId, updateLessonAttendanceDto.updates);
  }
}
