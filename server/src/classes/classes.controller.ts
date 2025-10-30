import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { EnrollStudentDto } from './dto/enroll-student.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @Roles('admin')
  create(@Body() createClassDto: CreateClassDto) {
    return this.classesService.create(createClassDto);
  }

  @Post(':id/students')
  @Roles('admin')
  enrollStudent(
    @Param('id') id: string,
    @Body() enrollStudentDto: EnrollStudentDto,
  ) {
    return this.classesService.enrollStudent(+id, enrollStudentDto.student_id);
  }

  @Post(':id/teachers')
  @Roles('admin')
  assignTeacher(
    @Param('id') id: string,
    @Body() assignTeacherDto: AssignTeacherDto,
  ) {
    return this.classesService.assignTeacher(
      +id,
      assignTeacherDto.teacher_id,
      assignTeacherDto.subject_id,
    );
  }

  @Get(':id/students')
  @Roles('admin', 'teacher')
  getEnrolledStudents(@Param('id') id: string) {
    return this.classesService.getEnrolledStudents(+id);
  }

  @Delete(':classId/students/:studentId')
  @Roles('admin')
  unenrollStudent(
    @Param('classId') classId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.classesService.unenrollStudent(+classId, +studentId);
  }

  @Get(':id/teachers')
  @Roles('admin')
  getAssignedTeachers(@Param('id') id: string) {
    return this.classesService.getAssignedTeachers(+id);
  }

  @Delete(':classId/teachers/:assignmentId')
  @Roles('admin')
  unassignTeacher(@Param('assignmentId') assignmentId: string) {
    return this.classesService.unassignTeacher(+assignmentId);
  }

  @Get()
  findAll() {
    return this.classesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.classesService.findOne(+id);
  }

  @Patch(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() updateClassDto: UpdateClassDto) {
    return this.classesService.update(+id, updateClassDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.classesService.remove(+id);
  }
}
