import { Controller, Post, Body, UseGuards, Get, Param, ParseIntPipe } from '@nestjs/common';
import { HomeworkSubmissionsService } from './homework-submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('homework-submissions')
export class HomeworkSubmissionsController {
  constructor(private readonly submissionsService: HomeworkSubmissionsService) {}

  @Post()
  @Roles('student')
  createOrUpdate(@Body() createSubmissionDto: CreateSubmissionDto, @GetUser() user: any) {
    return this.submissionsService.createOrUpdate(createSubmissionDto, user.id);
  }

  @Get('homework/:homeworkId')
  @Roles('teacher')
  getSubmissionsForHomework(@Param('homeworkId', ParseIntPipe) homeworkId: number) {
    return this.submissionsService.getSubmissionsForHomework(homeworkId);
  }
}
