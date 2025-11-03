import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { CreateScheduleTemplateDto } from './dto/create-schedule-template.dto';
import { UpdateScheduleTemplateDto } from './dto/update-schedule-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { GetUser } from '../auth/decorators/get-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Get('my')
  getMySchedule(@GetUser() user: any, @Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.scheduleService.getMySchedule(user, startDate, endDate);
  }

  @Post()
  @Roles('admin', 'teacher')
  create(@Body() createScheduleDto: CreateScheduleDto) {
    return this.scheduleService.create(createScheduleDto);
  }

  @Post('ensure')
  @Roles('admin', 'teacher')
  ensure(@Body() createScheduleDto: CreateScheduleDto) {
    return this.scheduleService.ensure(createScheduleDto);
  }

  @Get()
  findAll() {
    return this.scheduleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.scheduleService.findOne(+id);
  }

  @Patch(':id')
  @Roles('admin', 'teacher')
  update(
    @Param('id') id: string,
    @Body() updateScheduleDto: UpdateScheduleDto,
  ) {
    return this.scheduleService.update(+id, updateScheduleDto);
  }

  @Delete(':id')
  @Roles('admin', 'teacher')
  remove(@Param('id') id: string) {
    return this.scheduleService.remove(+id);
  }

  // Эндпоинты для работы с шаблонами расписания
  @Get('templates/:classId')
  @Roles('admin', 'teacher')
  getScheduleTemplate(@Param('classId') classId: string) {
    return this.scheduleService.getScheduleTemplate(+classId);
  }

  @Post('templates')
  @Roles('admin')
  createScheduleTemplate(@Body() dto: CreateScheduleTemplateDto) {
    return this.scheduleService.createScheduleTemplate(dto);
  }

  @Patch('templates/:id')
  @Roles('admin')
  updateScheduleTemplate(@Param('id') id: string, @Body() dto: UpdateScheduleTemplateDto) {
    return this.scheduleService.updateScheduleTemplate(+id, dto);
  }

  @Delete('templates/:id')
  @Roles('admin')
  deleteScheduleTemplate(@Param('id') id: string) {
    return this.scheduleService.deleteScheduleTemplate(+id);
  }
}
