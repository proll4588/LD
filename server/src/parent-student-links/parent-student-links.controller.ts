
import { Controller, Post, Param, ParseIntPipe, Delete, Get, Body, UseGuards } from '@nestjs/common';
import { ParentStudentLinksService } from './parent-student-links.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
@Controller('parent-student-links')
export class ParentStudentLinksController {
  constructor(private readonly parentStudentLinksService: ParentStudentLinksService) {}

  @Get(':studentId/parents')
  async getParentsOfStudent(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.parentStudentLinksService.getParentsOfStudent(studentId);
  }

  @Post(':studentId/parents')
  async linkParentToStudent(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Body('parentId', ParseIntPipe) parentId: number,
  ) {
    return this.parentStudentLinksService.linkParentToStudent(studentId, parentId);
  }

  @Delete(':studentId/parents/:parentId')
  async unlinkParentFromStudent(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Param('parentId', ParseIntPipe) parentId: number,
  ) {
    return this.parentStudentLinksService.unlinkParentFromStudent(studentId, parentId);
  }
}
