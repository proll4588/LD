import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Request, Query } from '@nestjs/common';
import { GradesService } from './grades.service';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';
import { CreateHomeworkGradeDto } from './dto/create-homework-grade.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('grades')
export class GradesController {
  constructor(private readonly gradesService: GradesService) {}

  @Post()
  @Roles('teacher')
  create(@Body() createGradeDto: CreateGradeDto) {
    return this.gradesService.create(createGradeDto);
  }

  @Post('homework-submission')
  @Roles('teacher')
  createOrUpdateHomeworkGrade(
    @Body() createHomeworkGradeDto: CreateHomeworkGradeDto,
    @Request() req: any, // Assuming user is attached to request by JwtAuthGuard
  ) {
    const teacherId = req.user.id; // Get teacher ID from authenticated user
    const { homeworkSubmissionId, gradeValue, comment } = createHomeworkGradeDto;
    return this.gradesService.createOrUpdateHomeworkGrade(
      homeworkSubmissionId,
      teacherId,
      gradeValue,
      comment,
    );
  }

  @Get()
  findAll() {
    return this.gradesService.findAll();
  }

  @Get('gradebook')
  @Roles('teacher')
  getGradebook(
    @Query('classId') classId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('subjectId') subjectId?: string,
    @Query('teacherId') teacherId?: string,
  ) {
    return this.gradesService.getGradebook(
      +classId,
      startDate,
      endDate,
      subjectId ? parseInt(subjectId, 10) : undefined,
      teacherId ? parseInt(teacherId, 10) : undefined,
    );
  }

  @Get('periods')
  @Roles('teacher')
  getPeriods(@Query('classId') classId: string) {
    return this.gradesService.getPeriods(+classId);
  }

  @Get('student-gradebook')
  @Roles('student', 'parent')
  getStudentGradebook(
    @Query('studentId') studentId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.gradesService.getStudentGradebook(+studentId, startDate, endDate);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.gradesService.findOne(+id);
  }

  @Patch(':id')
  @Roles('teacher')
  update(@Param('id') id: string, @Body() updateGradeDto: UpdateGradeDto) {
    return this.gradesService.update(+id, updateGradeDto);
  }

  @Delete(':id')
  @Roles('teacher')
  remove(@Param('id') id: string) {
    return this.gradesService.remove(+id);
  }
}
