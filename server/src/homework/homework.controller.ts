import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { HomeworkService } from './homework.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { GetUser } from '../auth/decorators/get-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('homework')
export class HomeworkController {
  constructor(private readonly homeworkService: HomeworkService) {}

  @Post()
  @Roles('teacher')
  create(@Body() createHomeworkDto: CreateHomeworkDto, @GetUser() user: any) {
    return this.homeworkService.create(createHomeworkDto, user.userId);
  }

  @Get()
  findAll() {
    return this.homeworkService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.homeworkService.findOne(+id);
  }

  @Get('for-schedule/:scheduleId')
  findAllForSchedule(@Param('scheduleId') scheduleId: string) {
    return this.homeworkService.findAllForSchedule(+scheduleId);
  }

  @Patch(':id')
  @Roles('teacher')
  update(
    @Param('id') id: string,
    @Body() updateHomeworkDto: UpdateHomeworkDto,
    @GetUser() user: any,
  ) {
    return this.homeworkService.update(+id, updateHomeworkDto, user.userId);
  }

  @Delete(':id')
  @Roles('teacher')
  remove(@Param('id') id: string, @GetUser() user: any) {
    return this.homeworkService.remove(+id, user.userId);
  }
}
